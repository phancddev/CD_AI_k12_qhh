import { after, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { lessons } from '../src/catalog.generated';
import { RoomDO } from '../worker/room';

class SqlStorageAdapter {
  constructor(private db: DatabaseSync) {}

  exec(query: string, ...bindings: unknown[]) {
    if (bindings.length === 0 && query.includes(';')) {
      this.db.exec(query);
      return {
        one: () => ({}),
        toArray: () => [],
      };
    }
    const stmt = this.db.prepare(query);
    const trimmed = query.trim().toUpperCase();
    const isRead = trimmed.startsWith('SELECT');
    if (isRead) {
      const rows = stmt.all(...(bindings as any[])) as Record<string, unknown>[];
      return {
        one: () => {
          if (rows.length === 0) throw new Error('No rows');
          return rows[0];
        },
        toArray: () => rows,
      };
    }
    stmt.run(...(bindings as any[]));
    return {
      one: () => ({}),
      toArray: () => [],
    };
  }
}

class MockSocket {
  attachment: any = null;
  sent: string[] = [];
  closed: { code: number; reason?: string } | null = null;
  accepted = false;

  serializeAttachment(val: unknown) {
    this.attachment = val;
  }

  deserializeAttachment() {
    return this.attachment;
  }

  send(msg: string) {
    this.sent.push(msg);
  }

  close(code = 1000, reason?: string) {
    if ([1005, 1006, 1015].includes(code) || code < 1000 || code > 4999) {
      throw new RangeError(`Invalid WebSocket close code: ${code}`);
    }
    this.closed = { code, reason };
  }

  lastJson<T = any>(): T {
    return JSON.parse(this.sent[this.sent.length - 1]) as T;
  }
}

const OriginalResponse = globalThis.Response;

class WorkersResponse extends OriginalResponse {
  webSocket?: unknown;

  constructor(body?: BodyInit | null, init?: ResponseInit & { webSocket?: unknown }) {
    if (init?.status === 101) {
      super(null, { status: 200, headers: init.headers });
      Object.defineProperty(this, 'status', { value: 101 });
      this.webSocket = init.webSocket;
      return;
    }
    super(body, init);
  }
}

function createHarness() {
  const sqlite = new DatabaseSync(':memory:');
  const sockets: MockSocket[] = [];
  let alarmAt: number | null = null;
  const d1Writes: { sql: string; args: unknown[] }[] = [];
  let d1CallsDuringPlay = 0;

  (globalThis as any).Response = WorkersResponse;
  (globalThis as any).WebSocketPair = class {
    0: MockSocket;
    1: MockSocket;
    constructor() {
      this[0] = new MockSocket();
      this[1] = new MockSocket();
    }
  };
  (globalThis as any).WebSocketRequestResponsePair = class {
    constructor(
      public request: string,
      public response: string,
    ) {}
  };

  const state = {
    storage: {
      sql: new SqlStorageAdapter(sqlite),
      async setAlarm(time: number) {
        alarmAt = time;
      },
      async deleteAlarm() {
        alarmAt = null;
      },
    },
    acceptWebSocket(ws: MockSocket) {
      ws.accepted = true;
      sockets.push(ws);
    },
    getWebSockets() {
      return sockets.filter((s) => !s.closed);
    },
    setWebSocketAutoResponse() {},
  } as unknown as DurableObjectState;

  const env = {
    DB: {
      prepare(sql: string) {
        return {
          bind(...args: unknown[]) {
            return { sql, args };
          },
        };
      },
      async batch(ops: { sql: string; args: unknown[] }[]) {
        d1CallsDuringPlay += 1;
        d1Writes.push(...ops);
        return [];
      },
    },
  } as any;

  const room = new RoomDO(state, env);

  async function connectPeer(role: 'host' | 'play', token: string, name = 'GV') {
    const res = await room.fetch(new Request(`https://room/${role}`));
    assert.equal(res.status, 101);
    const serverWs = sockets[sockets.length - 1];
    await room.webSocketMessage(
      serverWs as unknown as WebSocket,
      JSON.stringify({ type: 'hello', token, name }),
    );
    return serverWs;
  }

  return {
    room,
    sqlite,
    sockets,
    d1Writes,
    getAlarm: () => alarmAt,
    getD1BatchCount: () => d1CallsDuringPlay,
    connectPeer,
  };
}

describe('RoomDO lifecycle, SQLite state, Hibernation & Mechanics (worker/room.ts)', () => {
  after(() => {
    globalThis.Response = OriginalResponse;
  });

  it('handles full Tiết 1 flow across all 6 main exercise types, speed_quiz isolation, kick, rename, locked reconnect, close codes, and alarm auto-close', async () => {
    const h = createHarness();
    const initRes = await h.room.fetch(
      new Request('https://room/init', {
        method: 'POST',
        body: JSON.stringify({ id: 'sess-1', lesson: 'tiet_01', mode: 'group' }),
      }),
    );
    assert.equal(initRes.status, 200);

    const meta = (await (
      await h.room.fetch(new Request('https://room/meta'))
    ).json()) as any;
    assert.equal(meta.open, true);
    assert.equal(meta.mode, 'group');

    const hostToken = '11111111-1111-4111-8111-111111111111';
    const p1Token = '22222222-2222-4222-8222-222222222222';
    const p2Token = '33333333-3333-4333-8333-333333333333';
    const p3Token = '44444444-4444-4444-8444-444444444444';

    const hostWs = await h.connectPeer('host', hostToken, 'GV');

    // Profanity check blocks inappropriate Vietnamese nickname
    await h.room.fetch(new Request('https://room/play'));
    const badWs = h.sockets[h.sockets.length - 1];
    await h.room.webSocketMessage(
      badWs as unknown as WebSocket,
      JSON.stringify({ type: 'hello', token: p3Token, name: 'đ ị t' }),
    );
    assert.match(badWs.lastJson().error, /biệt danh/i);

    await h.connectPeer('play', p1Token, 'Nhóm An');
    const p2Ws = await h.connectPeer('play', p2Token, 'Nhóm Bình');

    // Rename player 2
    await h.room.webSocketMessage(
      p2Ws as unknown as WebSocket,
      JSON.stringify({
        type: 'hello',
        token: p2Token,
        name: 'Nhóm Bình Mới',
        rename: true,
      }),
    );
    assert.equal(
      hostWs.lastJson().roster.some((r: any) => r.name === 'Nhóm Bình Mới'),
      true,
    );

    // Host locks room; stranger blocked, existing token p1 reconnects fine
    await h.room.webSocketMessage(
      hostWs as unknown as WebSocket,
      JSON.stringify({ type: 'lock', index: 0, phase: 'LOBBY' }),
    );
    assert.equal(hostWs.lastJson().state.locked, true);

    await h.room.fetch(new Request('https://room/play'));
    const blockedWs = h.sockets[h.sockets.length - 1];
    await h.room.webSocketMessage(
      blockedWs as unknown as WebSocket,
      JSON.stringify({ type: 'hello', token: p3Token, name: 'Người lạ' }),
    );
    assert.equal(blockedWs.closed?.code, 1008);

    const p1Reconnected = await h.connectPeer('play', p1Token, 'Ignored Name');
    assert.equal(p1Reconnected.closed, null);

    // Safe close codes (1005/1006/1015) must not throw
    h.room.webSocketClose(blockedWs as unknown as WebSocket, 1006);
    h.room.webSocketClose(blockedWs as unknown as WebSocket, 1005);
    h.room.webSocketClose(blockedWs as unknown as WebSocket, 1015);
    assert.equal(blockedWs.closed?.code, 1000);

    // 1) t1_warmup_1 (checkpoint_gate)
    const t1Acts = lessons['tiet_01'].activities;
    const warmup1 = t1Acts[0];
    await h.room.webSocketMessage(
      hostWs as unknown as WebSocket,
      JSON.stringify({ type: 'next', index: 0, phase: 'LOBBY' }),
    );
    // Double-click next with stale phase must be rejected
    await h.room.webSocketMessage(
      hostWs as unknown as WebSocket,
      JSON.stringify({ type: 'next', index: 0, phase: 'LOBBY' }),
    );
    assert.match(hostWs.lastJson().error, /chuyển chặng/);

    await h.room.webSocketMessage(
      p1Reconnected as unknown as WebSocket,
      JSON.stringify({
        type: 'answer',
        index: 0,
        value: { choice: warmup1.options![warmup1.correctIndex!] },
      }),
    );
    await h.room.webSocketMessage(
      p2Ws as unknown as WebSocket,
      JSON.stringify({
        type: 'answer',
        index: 0,
        value: {
          choice:
            warmup1.options![
              (warmup1.correctIndex! + 1) % warmup1.options!.length
            ],
        },
      }),
    );
    assert.equal(hostWs.lastJson().stats.count, 2);
    assert.equal(h.getD1BatchCount(), 0);

    // 2) t1_checkpoints (index 3, lifecycle_checkpoints)
    const cpAct = t1Acts[3];
    const cpAnswer: Record<string, string> = {};
    for (const s of cpAct.stages!.filter((x) => x.recommendedCore)) {
      cpAnswer[`${s.id}.role`] = s.ownerOptions[s.correctOwnerIndex];
      cpAnswer[`${s.id}.effect`] =
        s.consequenceOptions[s.correctConsequenceIndex];
    }
    await h.room.webSocketMessage(
      hostWs as unknown as WebSocket,
      JSON.stringify({ type: 'jump', targetIndex: 3 }),
    );
    assert.equal(hostWs.lastJson().activity.id, 't1_checkpoints');

    await h.room.webSocketMessage(
      p1Reconnected as unknown as WebSocket,
      JSON.stringify({
        type: 'answer',
        index: 3,
        value: cpAnswer,
      }),
    );
    assert.equal(hostWs.lastJson().stats.stages[1].ownerCorrectPct, 100);

    // 3) t1_control_models (index 4, category_match)
    const cmAct = t1Acts[4];
    const cmAnswer = Object.fromEntries(
      cmAct.items!.map((item, idx) => [
        String(idx),
        cmAct.categories![item.correctCategoryIndex],
      ]),
    );
    await h.room.webSocketMessage(
      hostWs as unknown as WebSocket,
      JSON.stringify({ type: 'jump', targetIndex: 4 }),
    );
    await h.room.webSocketMessage(
      p1Reconnected as unknown as WebSocket,
      JSON.stringify({
        type: 'answer',
        index: 4,
        value: cmAnswer,
      }),
    );
    assert.equal(hostWs.lastJson().stats.rows.length, cmAct.items!.length);

    // 4) t1_legal_audit (index 5, criteria_evidence)
    await h.room.webSocketMessage(
      hostWs as unknown as WebSocket,
      JSON.stringify({ type: 'jump', targetIndex: 5 }),
    );
    await h.room.webSocketMessage(
      p1Reconnected as unknown as WebSocket,
      JSON.stringify({
        type: 'answer',
        index: 5,
        value: {
          '0.status': 'Chưa đạt',
          '0.evidence': 'E1',
          '1.status': 'Đạt',
          '1.evidence': 'E2',
          '2.status': 'Chưa đạt',
          '2.evidence': 'E4',
          '3.status': 'Chưa đạt',
          '3.evidence': 'E1',
        },
      }),
    );
    assert.equal(hostWs.lastJson().stats.rows[1].secondaryBreakdown.find((x: any) => x.label === 'E2').pct, 100);

    // Kick player 2 -> excluded from roster, stats, and ranking
    const p2RowId = hostWs
      .lastJson()
      .roster.find((r: any) => r.name === 'Nhóm Bình Mới').id;
    await h.room.webSocketMessage(
      hostWs as unknown as WebSocket,
      JSON.stringify({ type: 'kick', id: p2RowId }),
    );
    assert.equal(p2Ws.closed?.code, 1008);
    assert.equal(hostWs.lastJson().roster.length, 1);

    // 5) t1_quiz_1 (index 6, speed_quiz) & pause/resume test
    await h.room.webSocketMessage(
      hostWs as unknown as WebSocket,
      JSON.stringify({ type: 'jump', targetIndex: 6 }),
    );
    assert.equal(hostWs.lastJson().activity.id, 't1_quiz_1');
    await h.room.webSocketMessage(
      hostWs as unknown as WebSocket,
      JSON.stringify({ type: 'pause' }),
    );
    assert.ok(hostWs.lastJson().state.remaining > 0);
    await h.room.webSocketMessage(
      hostWs as unknown as WebSocket,
      JSON.stringify({ type: 'pause' }),
    );
    assert.equal(hostWs.lastJson().state.remaining, 0);

    const quiz1Act = t1Acts[6];
    await h.room.webSocketMessage(
      p1Reconnected as unknown as WebSocket,
      JSON.stringify({
        type: 'answer',
        index: 6,
        value: {
          choice: quiz1Act.options![quiz1Act.correctIndex!],
        },
      }),
    );

    // Reveal explanation -> ownResult included and ranking only sums speed_quiz (100..150, NOT +12 from t1_checkpoints)
    await h.room.webSocketMessage(
      hostWs as unknown as WebSocket,
      JSON.stringify({ type: 'next', index: 6, phase: 'ACTIVE' }),
    );
    await h.room.webSocketMessage(
      hostWs as unknown as WebSocket,
      JSON.stringify({ type: 'next', index: 6, phase: 'LOCKED' }),
    );
    const playerReveal = p1Reconnected.lastJson();
    assert.equal(playerReveal.reveal.ownResult.correct, true);
    assert.ok(
      playerReveal.ranking[0].score >= 100 && playerReveal.ranking[0].score <= 150,
    );

    // 6) t1_boss_case (index 11, order_and_short_text)
    await h.room.webSocketMessage(
      hostWs as unknown as WebSocket,
      JSON.stringify({ type: 'jump', targetIndex: 11 }),
    );
    await h.room.webSocketMessage(
      p1Reconnected as unknown as WebSocket,
      JSON.stringify({
        type: 'answer',
        index: 11,
        value: {
          step0: 'step_kill',
          step1: 'step_rollback',
          step2: 'step_fix',
          audit: 'Kiểm tra phiên bản tệp đầu vào và người phê duyệt',
        },
      }),
    );
    assert.deepEqual(hostWs.lastJson().stats.textResponses, [
      'Kiểm tra phiên bản tệp đầu vào và người phê duyệt',
    ]);

    // Trigger alarm after idle timeout -> auto_closed flush to D1
    const roomRow = JSON.parse(
      String(h.sqlite.prepare('SELECT data FROM room').get().data),
    );
    roomRow.touched = Date.now() - 50 * 60 * 1000;
    h.sqlite.prepare('UPDATE room SET data = ?').run(JSON.stringify(roomRow));
    await h.room.alarm();

    assert.equal(h.getD1BatchCount(), 1);
    assert.equal(h.d1Writes[0].args[0], 'auto_closed');
    assert.equal(h.d1Writes[0].args[2], 1); // kicked p2 excluded from participant_count
    assert.equal(h.getAlarm(), null);
  });

  it('supports policy_wall submissions and realtime vote_card deduplication through RoomDO', async () => {
    const h = createHarness();
    lessons['tiet_03'] = {
      lessonId: 'tiet_03',
      title: 'Tiết 3 test',
      coreCodes: ['12.A2.1'],
      activities: [
        {
          id: 't3_wall',
          phase: 'practice',
          defaultMode: 'phone_qr',
          mechanic: 'policy_wall',
          prompt: 'Đề xuất quy tắc đạo đức',
          explanation: 'Tôn trọng sự thật và quyền riêng tư',
          shortTextPrompt: 'Gửi quy tắc',
          allowVote: true,
        },
      ],
    };

    try {
      await h.room.fetch(
        new Request('https://room/init', {
          method: 'POST',
          body: JSON.stringify({ id: 'sess-wall', lesson: 'tiet_03', mode: 'group' }),
        }),
      );
      const hostWs = await h.connectPeer('host', '11111111-1111-4111-8111-111111111111', 'GV');
      const p1Ws = await h.connectPeer('play', '22222222-2222-4222-8222-222222222222', 'Nhóm 1');
      const p2Ws = await h.connectPeer('play', '33333333-3333-4333-8333-333333333333', 'Nhóm 2');

      await h.room.webSocketMessage(
        hostWs as unknown as WebSocket,
        JSON.stringify({ type: 'next', index: 0, phase: 'LOBBY' }),
      );
      await h.room.webSocketMessage(
        p1Ws as unknown as WebSocket,
        JSON.stringify({ type: 'answer', index: 0, value: { proposal: 'Luôn thông báo đây là AI' } }),
      );
      await h.room.webSocketMessage(
        p2Ws as unknown as WebSocket,
        JSON.stringify({ type: 'answer', index: 0, value: { proposal: 'Không lưu dữ liệu cá nhân' } }),
      );

      const cards = hostWs.lastJson().stats.cards;
      assert.equal(cards.length, 2);
      const card1Id = cards.find((c: any) => c.text.includes('thông báo')).id;

      // Player 2 votes twice for card 1 (idempotent -> 1 vote)
      await h.room.webSocketMessage(
        p2Ws as unknown as WebSocket,
        JSON.stringify({ type: 'vote_card', index: 0, targetId: card1Id }),
      );
      await h.room.webSocketMessage(
        p2Ws as unknown as WebSocket,
        JSON.stringify({ type: 'vote_card', index: 0, targetId: card1Id }),
      );

      const updatedCards = hostWs.lastJson().stats.cards;
      assert.equal(updatedCards[0].id, card1Id);
      assert.equal(updatedCards[0].votes, 1);
      assert.equal(p2Ws.lastJson().stats.cards[0].votedByMe, true);
    } finally {
      delete lessons['tiet_03'];
    }
  });

  it('broadcasts live roster, online presence, and selfId to host and all players in LOBBY', async () => {
    const h = createHarness();
    await h.room.fetch(
      new Request('https://room/init', {
        method: 'POST',
        body: JSON.stringify({ id: 'sess-lobby', lesson: 'tiet_01', mode: 'individual' }),
      }),
    );

    const hostWs = await h.connectPeer('host', '11111111-1111-4111-8111-111111111111', 'GV');
    assert.deepEqual(hostWs.lastJson().roster, []);

    const p1Ws = await h.connectPeer('play', '22222222-2222-4222-8222-222222222222', 'Minh Anh');
    const p1Initial = p1Ws.lastJson();
    assert.equal(p1Initial.roster.length, 1);
    assert.equal(p1Initial.selfId, p1Initial.roster[0].id);
    assert.equal(p1Initial.roster[0].online, true);
    assert.equal(hostWs.lastJson().roster[0].online, true);

    const p2Ws = await h.connectPeer('play', '33333333-3333-4333-8333-333333333333', 'Gia Bảo');
    const p1AfterJoin = p1Ws.lastJson();
    assert.equal(p1AfterJoin.roster.length, 2);
    assert.equal(p1AfterJoin.selfId, p1Initial.selfId);
    assert.equal(
      p1AfterJoin.roster.every((r: any) => r.online === true && !('token' in r)),
      true,
    );
    assert.equal(hostWs.lastJson().roster.length, 2);

    // Player 2 disconnects while still in LOBBY -> both Host and Player 1 receive online: false
    h.room.webSocketClose(p2Ws as unknown as WebSocket, 1000);
    const hostAfterLeave = hostWs.lastJson().roster;
    const p1AfterLeave = p1Ws.lastJson().roster;
    assert.equal(hostAfterLeave.find((r: any) => r.name === 'Minh Anh')?.online, true);
    assert.equal(hostAfterLeave.find((r: any) => r.name === 'Gia Bảo')?.online, false);
    assert.equal(p1AfterLeave.find((r: any) => r.name === 'Gia Bảo')?.online, false);
  });
});
