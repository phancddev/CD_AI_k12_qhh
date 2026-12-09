import type { Env } from './index';
import { lessons } from '../src/catalog.generated';
import {
  buildReveal,
  computeStats,
  exercise,
  grade,
  initial,
  jumpTo,
  next,
} from '../src/engine';
import { isInappropriate } from '../src/profanity';
import type {
  Answer,
  PlayMode,
  RankingEntry,
  RoomSnapshot,
  RoomState,
  RosterPlayer,
  RoundSummary,
  StatsResult,
  SubmissionRecord,
  SummaryPayload,
} from '../src/types';

const IDLE_TIMEOUT_MS = 45 * 60 * 1000;

type Room = RoomState & {
  id: string;
  lesson: string;
  mode: PlayMode;
  touched: number;
  closing?: string;
};

interface PeerAttachment {
  role: 'host' | 'play';
  token?: string;
}

export class RoomDO {
  private sql: SqlStorage;

  constructor(
    private ctx: DurableObjectState,
    private env: Env,
  ) {
    this.sql = ctx.storage.sql;
    if (typeof WebSocketRequestResponsePair === 'function') {
      this.ctx.setWebSocketAutoResponse(
        new WebSocketRequestResponsePair('ping', 'pong'),
      );
    }
    this.sql.exec(`
      CREATE TABLE IF NOT EXISTS room(data TEXT);
      CREATE TABLE IF NOT EXISTS players(token TEXT PRIMARY KEY, name TEXT, kicked INTEGER DEFAULT 0);
      CREATE TABLE IF NOT EXISTS answers(token TEXT, idx INTEGER, data TEXT, score INTEGER, PRIMARY KEY(token, idx));
      CREATE TABLE IF NOT EXISTS votes(voter_token TEXT, idx INTEGER, target_token TEXT, PRIMARY KEY(voter_token, idx, target_token));
    `);
  }

  private read(): Room {
    return JSON.parse(
      this.sql.exec('SELECT data FROM room').one().data as string,
    ) as Room;
  }

  private async save(room: Room): Promise<void> {
    this.sql.exec('UPDATE room SET data = ?', JSON.stringify(room));
    const nextAlarm = Math.min(room.touched + IDLE_TIMEOUT_MS, room.deadline || Infinity);
    await this.ctx.storage.setAlarm(nextAlarm);
  }

  async fetch(req: Request): Promise<Response> {
    const role = new URL(req.url).pathname.slice(1);

    if (role === 'init') {
      const payload = (await req.json()) as {
        id: string;
        lesson: string;
        mode: PlayMode;
      };
      const room: Room = {
        ...initial(),
        ...payload,
        touched: Date.now(),
      };
      this.sql.exec('DELETE FROM room');
      this.sql.exec('INSERT INTO room VALUES(?)', JSON.stringify(room));
      await this.save(room);
      return new Response('ok');
    }

    if (role === 'meta') {
      const exists = this.sql.exec('SELECT data FROM room').toArray();
      if (!exists.length) {
        return new Response('Không tìm thấy phòng', { status: 404 });
      }
      const room = JSON.parse(String(exists[0].data)) as Room;
      return Response.json({
        open: !room.closing,
        mode: room.mode,
        lesson: room.lesson,
        lessonTitle: lessons[room.lesson]?.title ?? '',
        locked: room.locked,
      });
    }

    const current = this.read();
    if (current.closing) {
      return new Response('Đã đóng', { status: 410 });
    }

    const pair = new WebSocketPair();
    this.ctx.acceptWebSocket(pair[1]);
    pair[1].serializeAttachment({
      role: role === 'host' ? 'host' : 'play',
    } satisfies PeerAttachment);
    return new Response(null, { status: 101, webSocket: pair[0] });
  }

  private getVotesMap(index: number): Record<number, number> {
    const voteRows = this.sql
      .exec(
        `SELECT tp.rowid AS targetId, COUNT(*) AS cnt
         FROM votes v
         JOIN players vp ON v.voter_token = vp.token
         JOIN players tp ON v.target_token = tp.token
         WHERE v.idx = ? AND vp.kicked = 0 AND tp.kicked = 0
         GROUP BY tp.rowid`,
        index,
      )
      .toArray();

    const map: Record<number, number> = Object.create(null);
    for (const row of voteRows) {
      map[Number(row.targetId)] = Number(row.cnt);
    }
    return map;
  }

  private computeRoundStats(lessonId: string, index: number): StatsResult {
    const lesson = lessons[lessonId];
    const activity = lesson.activities[index];
    const rows = this.sql
      .exec(
        `SELECT p.rowid AS playerId, a.token, a.data, a.score
         FROM answers a
         JOIN players p ON a.token = p.token
         WHERE a.idx = ? AND p.kicked = 0`,
        index,
      )
      .toArray();

    const submissions: SubmissionRecord[] = rows.map((row) => ({
      playerId: Number(row.playerId),
      token: String(row.token),
      value: JSON.parse(String(row.data)) as Answer,
      score: Number(row.score),
    }));

    const votes =
      activity.mechanic === 'policy_wall' ? this.getVotesMap(index) : {};
    const stats = computeStats(activity, submissions, votes);
    return stats;
  }

  private queryQuizRanking(lessonId: string): RankingEntry[] {
    const quizIndices = lessons[lessonId].activities
      .map((act, idx) => (act.mechanic === 'speed_quiz' ? idx : -1))
      .filter((idx) => idx >= 0);

    if (quizIndices.length === 0) {
      return [];
    }

    const placeholders = quizIndices.map(() => '?').join(', ');
    const rows = this.sql
      .exec(
        `SELECT p.name, COALESCE(SUM(a.score), 0) AS score
         FROM players p
         JOIN answers a ON p.token = a.token
         WHERE p.kicked = 0 AND a.idx IN (${placeholders})
         GROUP BY p.token
         ORDER BY score DESC, p.rowid ASC
         LIMIT 10`,
        ...quizIndices,
      )
      .toArray();

    return rows.map((row) => ({
      name: String(row.name),
      score: Number(row.score),
    }));
  }

  private queryOverallRanking(): RankingEntry[] {
    const rows = this.sql
      .exec(
        `SELECT p.name, COALESCE(SUM(a.score), 0) AS score
         FROM players p
         JOIN answers a ON p.token = a.token
         WHERE p.kicked = 0
         GROUP BY p.token
         ORDER BY score DESC, p.rowid ASC
         LIMIT 10`,
      )
      .toArray();

    return rows.map((row) => ({
      name: String(row.name),
      score: Number(row.score),
    }));
  }

  private buildSummaryPayload(room: Room): SummaryPayload {
    const lesson = lessons[room.lesson];
    const totalParticipants = Number(
      this.sql.exec('SELECT COUNT(*) AS n FROM players WHERE kicked = 0').one().n,
    );

    const rounds: RoundSummary[] = lesson.activities.map((activity, idx) => {
      const stats = this.computeRoundStats(room.lesson, idx);
      const points = Number(
        this.sql
          .exec(
            `SELECT COALESCE(SUM(a.score), 0) AS n
             FROM answers a
             JOIN players p ON a.token = p.token
             WHERE a.idx = ? AND p.kicked = 0`,
            idx,
          )
          .one().n,
      );
      return {
        id: activity.id,
        prompt: activity.prompt,
        mechanic: activity.mechanic,
        count: stats.count,
        points,
        tally: stats.tally,
        stats,
      };
    });

    const totalPoints = Number(
      this.sql
        .exec(
          `SELECT COALESCE(SUM(a.score), 0) AS n
           FROM answers a
           JOIN players p ON a.token = p.token
           WHERE p.kicked = 0`,
        )
        .one().n,
    );

    return {
      totalParticipants,
      averageScore:
        totalParticipants > 0
          ? Number((totalPoints / totalParticipants).toFixed(1))
          : 0,
      quizRanking: this.queryQuizRanking(room.lesson),
      overallRanking: this.queryOverallRanking(),
      rounds,
    };
  }

  private getActivePlayerTokens(excludeWs?: WebSocket): Set<string> {
    const active = new Set<string>();
    for (const sock of this.ctx.getWebSockets()) {
      if (excludeWs && sock === excludeWs) {
        continue;
      }
      const peer = sock.deserializeAttachment() as PeerAttachment | null;
      if (peer?.role === 'play' && peer.token) {
        active.add(peer.token);
      }
    }
    return active;
  }

  private queryRoster(activeTokens: Set<string>): RosterPlayer[] {
    return this.sql
      .exec(
        'SELECT rowid AS id, token, name FROM players WHERE kicked = 0 ORDER BY rowid ASC',
      )
      .toArray()
      .map((row) => ({
        id: Number(row.id),
        name: String(row.name),
        online: activeTokens.has(String(row.token)),
      }));
  }

  private snapshot(ws: WebSocket, room: Room, offlineWs?: WebSocket): void {
    const peer = ws.deserializeAttachment() as PeerAttachment | null;
    if (!peer?.token) {
      return;
    }

    const lesson = lessons[room.lesson];
    const activity = lesson.activities[room.index];
    const isHost = peer.role === 'host';
    const isReveal = room.phase === 'REVEAL_EXPLANATION';

    const ownRow = isHost
      ? undefined
      : this.sql
          .exec(
            'SELECT data FROM answers WHERE token = ? AND idx = ?',
            peer.token,
            room.index,
          )
          .toArray()[0];
    const ownAnswer = ownRow
      ? (JSON.parse(String(ownRow.data)) as Answer)
      : null;

    let selfId: number | undefined;
    if (!isHost) {
      const selfRow = this.sql
        .exec(
          'SELECT rowid AS id FROM players WHERE token = ? AND kicked = 0',
          peer.token,
        )
        .toArray()[0] as { id: number } | undefined;
      if (selfRow) {
        selfId = Number(selfRow.id);
      }
    }

    const roster =
      isHost || room.phase === 'LOBBY'
        ? this.queryRoster(this.getActivePlayerTokens(offlineWs))
        : undefined;

    let ranking: RankingEntry[] | undefined;
    if (room.ranking && room.phase !== 'LOBBY') {
      ranking =
        activity.mechanic === 'speed_quiz'
          ? this.queryQuizRanking(room.lesson)
          : this.queryOverallRanking();
    }

    let stats: StatsResult | undefined;
    if (isHost && room.phase !== 'LOBBY' && room.phase !== 'SUMMARY') {
      stats = this.computeRoundStats(room.lesson, room.index);
    } else if (
      !isHost &&
      activity.mechanic === 'policy_wall' &&
      (room.phase === 'ACTIVE' || room.phase === 'LOCKED' || isReveal)
    ) {
      const publicStats = this.computeRoundStats(room.lesson, room.index);
      const myVotes = new Set(
        this.sql
          .exec(
            `SELECT tp.rowid AS targetId
             FROM votes v
             JOIN players tp ON v.target_token = tp.token
             WHERE v.voter_token = ? AND v.idx = ? AND tp.kicked = 0`,
            peer.token,
            room.index,
          )
          .toArray()
          .map((row) => Number(row.targetId)),
      );
      stats = {
        ...publicStats,
        cards: publicStats.cards?.map((card) => ({
          ...card,
          votedByMe: myVotes.has(card.id),
        })),
      };
    }

    const summary =
      room.phase === 'SUMMARY' ? this.buildSummaryPayload(room) : undefined;

    const payload: RoomSnapshot = {
      state: {
        ...room,
        lessonTitle: lesson.title,
        totalActivities: lesson.activities.length,
        activitiesMeta: isHost
          ? lesson.activities.map((act, idx) => ({
              index: idx,
              id: act.id,
              phase: act.phase,
              mechanic: act.mechanic,
              prompt: act.prompt,
            }))
          : undefined,
      },
      activity:
        room.phase === 'LOBBY' || room.phase === 'SUMMARY'
          ? null
          : exercise(activity),
      reveal: isReveal ? buildReveal(activity, ownAnswer) : null,
      own: ownAnswer,
      selfId,
      roster,
      ranking,
      stats,
      summary,
    };

    ws.send(JSON.stringify(payload));
  }

  private broadcast(
    room: Room,
    hostOnly = false,
    options?: { skipWs?: WebSocket; offlineWs?: WebSocket },
  ): void {
    for (const ws of this.ctx.getWebSockets()) {
      if (options?.skipWs && ws === options.skipWs) {
        continue;
      }
      const peer = ws.deserializeAttachment() as PeerAttachment | null;
      if (hostOnly && peer?.role !== 'host') {
        continue;
      }
      try {
        this.snapshot(ws, room, options?.offlineWs);
      } catch {
        try {
          ws.close(1011, 'Kết nối lại');
        } catch {
          // Ignore close errors on already-closed sockets.
        }
      }
    }
  }

  async webSocketMessage(ws: WebSocket, raw: string | ArrayBuffer): Promise<void> {
    try {
      if (typeof raw !== 'string' || raw.length > 16000) {
        throw new Error('Gói tin không hợp lệ');
      }
      const msg = JSON.parse(raw) as Record<string, unknown>;
      const peer = ws.deserializeAttachment() as PeerAttachment;
      const room = this.read();
      const lesson = lessons[room.lesson];

      if (room.closing) {
        throw new Error('Phòng đã đóng');
      }

      if (msg.type === 'hello') {
        if (typeof msg.token !== 'string' || !/^[a-f0-9-]{36}$/.test(msg.token)) {
          throw new Error('Mã nối lại không hợp lệ');
        }
        if (peer.token && peer.token !== msg.token) {
          throw new Error('Phiên kết nối không khớp');
        }

        if (peer.role === 'play') {
          const existing = this.sql
            .exec('SELECT name, kicked FROM players WHERE token = ?', msg.token)
            .toArray()[0] as { name: string; kicked: number } | undefined;

          if (existing?.kicked) {
            ws.close(1008, 'Bạn đã bị mời khỏi phòng');
            return;
          }
          if (!existing && room.locked) {
            ws.close(1008, 'Phòng đã khóa');
            return;
          }

          if (!existing) {
            const name = typeof msg.name === 'string' ? msg.name.trim() : '';
            if (!name || name.length > 32 || isInappropriate(name)) {
              throw new Error('Hãy chọn biệt danh khác');
            }
            this.sql.exec(
              'INSERT INTO players(token, name, kicked) VALUES(?, ?, 0)',
              msg.token,
              name,
            );
          } else if (msg.rename === true && typeof msg.name === 'string') {
            const newName = msg.name.trim();
            if (!newName || newName.length > 32 || isInappropriate(newName)) {
              throw new Error('Hãy chọn biệt danh khác');
            }
            this.sql.exec(
              'UPDATE players SET name = ? WHERE token = ?',
              newName,
              msg.token,
            );
          }
        }

        ws.serializeAttachment({ ...peer, token: msg.token } satisfies PeerAttachment);
        room.touched = Date.now();
        await this.save(room);
        this.snapshot(ws, room);
        this.broadcast(room, room.phase !== 'LOBBY', { skipWs: ws });
        return;
      }

      if (!peer.token) {
        throw new Error('Hãy vào phòng');
      }

      if (peer.role === 'play') {
        const playerRow = this.sql
          .exec('SELECT kicked FROM players WHERE token = ?', peer.token)
          .toArray()[0] as { kicked: number } | undefined;
        if (!playerRow || playerRow.kicked) {
          ws.close(1008, 'Bạn đã bị mời khỏi phòng');
          return;
        }

        const activity = lesson.activities[room.index];

        if (msg.type === 'vote_card') {
          if (
            activity.mechanic !== 'policy_wall' ||
            (room.phase !== 'ACTIVE' && room.phase !== 'LOCKED') ||
            msg.index !== room.index
          ) {
            throw new Error('Chưa thể bình chọn thẻ lúc này');
          }
          const targetId = msg.targetId;
          if (
            typeof targetId !== 'number' ||
            !Number.isInteger(targetId) ||
            targetId <= 0
          ) {
            throw new Error('Thẻ bình chọn không hợp lệ');
          }
          const targetRow = this.sql
            .exec(
              'SELECT token FROM players WHERE rowid = ? AND kicked = 0',
              targetId,
            )
            .toArray()[0] as { token: string } | undefined;
          if (!targetRow) {
            throw new Error('Thẻ không tồn tại');
          }
          if (msg.remove === true) {
            this.sql.exec(
              'DELETE FROM votes WHERE voter_token = ? AND idx = ? AND target_token = ?',
              peer.token,
              room.index,
              targetRow.token,
            );
          } else {
            this.sql.exec(
              'INSERT OR IGNORE INTO votes(voter_token, idx, target_token) VALUES(?, ?, ?)',
              peer.token,
              room.index,
              targetRow.token,
            );
          }
          room.touched = Date.now();
          await this.save(room);
          this.broadcast(room);
          return;
        }

        if (
          msg.type !== 'answer' ||
          room.phase !== 'ACTIVE' ||
          msg.index !== room.index ||
          room.remaining > 0 ||
          (room.deadline > 0 && Date.now() >= room.deadline)
        ) {
          throw new Error('Câu đã khóa');
        }

        const serializedValue = JSON.stringify(msg.value ?? {});
        if (isInappropriate(serializedValue)) {
          throw new Error('Hãy chỉnh lại nội dung');
        }

        let remainingRatio = 0;
        if (room.deadline > 0 && activity.timeLimitSec) {
          remainingRatio = Math.max(
            0,
            Math.min(1, (room.deadline - Date.now()) / (activity.timeLimitSec * 1000)),
          );
        }

        const score = grade(activity, msg.value as Answer, { remainingRatio });
        this.sql.exec(
          'INSERT OR IGNORE INTO answers(token, idx, data, score) VALUES(?, ?, ?, ?)',
          peer.token,
          room.index,
          serializedValue,
          score,
        );

        room.touched = Date.now();
        await this.save(room);
        this.snapshot(ws, room);
        if (activity.mechanic === 'policy_wall') {
          this.broadcast(room);
        } else {
          this.broadcast(room, true);
        }
        return;
      }

      // Host commands
      if (
        msg.type === 'next' &&
        (msg.index !== room.index || msg.phase !== room.phase)
      ) {
        throw new Error('Màn hình đã chuyển chặng');
      }

      switch (msg.type) {
        case 'next':
          Object.assign(room, next(room, lesson));
          break;
        case 'jump': {
          const targetIndex = Number(msg.targetIndex);
          Object.assign(room, jumpTo(room, lesson, targetIndex));
          break;
        }
        case 'lock':
          room.locked = !room.locked;
          break;
        case 'ranking':
          room.ranking = !room.ranking;
          break;
        case 'pause':
          if (room.remaining > 0) {
            room.deadline = Date.now() + room.remaining;
            room.remaining = 0;
          } else if (room.deadline > 0) {
            room.remaining = Math.max(1, room.deadline - Date.now());
            room.deadline = 0;
          }
          break;
        case 'kick': {
          const targetId = Number(msg.id);
          const row = this.sql
            .exec('SELECT token FROM players WHERE rowid = ?', targetId)
            .toArray()[0] as { token: string } | undefined;
          if (row) {
            this.sql.exec(
              'UPDATE players SET kicked = 1 WHERE token = ?',
              row.token,
            );
            for (const sock of this.ctx.getWebSockets()) {
              const sockPeer = sock.deserializeAttachment() as PeerAttachment | null;
              if (sockPeer?.token === row.token) {
                try {
                  sock.close(1008, 'Đã rời phòng');
                } catch {
                  // Ignore close error.
                }
              }
            }
          }
          break;
        }
        case 'close':
          await this.finish(room, 'completed');
          return;
        default:
          throw new Error('Lệnh không hợp lệ');
      }

      if (room.phase === 'SUMMARY') {
        await this.finish(room, 'completed');
        return;
      }

      room.touched = Date.now();
      await this.save(room);
      this.broadcast(room);
    } catch (error) {
      ws.send(
        JSON.stringify({
          error: error instanceof Error ? error.message : 'Lỗi phòng',
        }),
      );
    }
  }

  private async finish(room: Room, status: string): Promise<void> {
    room.closing = status;
    room.phase = 'SUMMARY';
    room.deadline = 0;
    room.remaining = 0;

    this.sql.exec('UPDATE room SET data = ?', JSON.stringify(room));
    await this.ctx.storage.setAlarm(Date.now() + 60000);

    const summary = this.buildSummaryPayload(room);

    await this.env.DB.batch([
      this.env.DB.prepare(
        "UPDATE lesson_sessions SET status = ?, summary_json = ?, participant_count = ?, ended_at = ? WHERE id = ? AND status = 'active'",
      ).bind(
        status,
        JSON.stringify(summary),
        summary.totalParticipants,
        Date.now(),
        room.id,
      ),
      this.env.DB.prepare('DELETE FROM active_rooms WHERE session_id = ?').bind(
        room.id,
      ),
    ]);

    this.broadcast(room);
    for (const ws of this.ctx.getWebSockets()) {
      try {
        ws.close(1000, 'Kết thúc');
      } catch {
        // Ignore close errors.
      }
    }
    await this.ctx.storage.deleteAlarm();
  }

  async alarm(): Promise<void> {
    const room = this.read();
    if (room.closing || Date.now() >= room.touched + IDLE_TIMEOUT_MS) {
      await this.finish(room, room.closing || 'auto_closed');
      return;
    }
    if (
      room.phase === 'ACTIVE' &&
      room.deadline > 0 &&
      Date.now() >= room.deadline
    ) {
      Object.assign(room, next(room, lessons[room.lesson]));
    }
    await this.save(room);
    this.broadcast(room);
  }

  private broadcastLobbyDisconnect(ws: WebSocket): void {
    try {
      const peer = ws.deserializeAttachment() as PeerAttachment | null;
      if (peer?.role !== 'play' || !peer.token) {
        return;
      }
      const rows = this.sql.exec('SELECT data FROM room').toArray();
      if (rows.length === 0) {
        return;
      }
      const room = JSON.parse(String(rows[0].data)) as Room;
      if (!room.closing && room.phase === 'LOBBY') {
        this.broadcast(room, false, { skipWs: ws, offlineWs: ws });
      }
    } catch {
      // Ignore cleanup broadcast errors.
    }
  }

  webSocketClose(ws: WebSocket, code: number): void {
    const safeCode =
      code === 1000 || (code >= 3000 && code <= 4999) ? code : 1000;
    try {
      ws.close(safeCode);
    } catch {
      // Socket already closed.
    }
    this.broadcastLobbyDisconnect(ws);
  }

  webSocketError(ws: WebSocket): void {
    try {
      ws.close(1011, 'Lỗi kết nối');
    } catch {
      // Socket already closed.
    }
    this.broadcastLobbyDisconnect(ws);
  }
}
