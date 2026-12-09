import {
  constantTimeEqual,
  cookieHeader,
  identity,
  password,
  token,
  verifyPassword,
} from './auth';
import { lessons } from '../src/catalog.generated';

export { RoomDO } from './room';

export interface Env {
  DB: D1Database;
  ROOM: DurableObjectNamespace;
  ASSETS: Fetcher;
  JWT_SECRET: string;
  TEACHER_INVITE_CODE: string;
  TURNSTILE_SECRET: string;
  TURNSTILE_SITE_KEY: string;
  LOCAL_DEV?: string;
}

class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

const ROOM_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

function json(data: unknown, status = 200, headers: Record<string, string> = {}): Response {
  return Response.json(data, {
    status,
    headers: {
      'Cache-Control': 'no-store',
      ...headers,
    },
  });
}

function fail(message: string, status: number): Response {
  return json({ error: message }, status);
}

function asTrimmedString(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

async function readJson(req: Request): Promise<Record<string, unknown>> {
  const raw = await req.text();
  if (!raw.trim()) {
    return {};
  }
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      throw new HttpError(400, 'Dữ liệu JSON phải là đối tượng');
    }
    return parsed as Record<string, unknown>;
  } catch (err) {
    if (err instanceof HttpError) {
      throw err;
    }
    throw new HttpError(400, 'Dữ liệu JSON không hợp lệ');
  }
}

function generateRoomCode(): string {
  const randomBytes = crypto.getRandomValues(new Uint8Array(6));
  return Array.from(
    randomBytes,
    (byte) => ROOM_ALPHABET[byte % ROOM_ALPHABET.length],
  ).join('');
}

async function verifyTurnstile(
  secret: string,
  challengeToken: string,
  expectedHostname: string,
): Promise<boolean> {
  const result = (await fetch(
    'https://challenges.cloudflare.com/turnstile/v0/siteverify',
    {
      method: 'POST',
      body: new URLSearchParams({
        secret,
        response: challengeToken,
      }),
    },
  ).then((r) => r.json())) as { success?: boolean; hostname?: string };

  return Boolean(result.success && result.hostname === expectedHostname);
}

function isLocalOrPrivateHost(hostname: string): boolean {
  if (
    ['localhost', '127.0.0.1', 'gv.localhost', 'hs.localhost'].includes(
      hostname,
    )
  ) {
    return true;
  }
  if (hostname.endsWith('.ts.net')) {
    return true;
  }
  if (/^100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.\d{1,3}\.\d{1,3}$/.test(hostname)) {
    return true;
  }
  return /^(10\.\d{1,3}\.\d{1,3}\.\d{1,3}|192\.168\.\d{1,3}\.\d{1,3}|172\.(1[6-9]|2\d|3[01])\.\d{1,3}\.\d{1,3})$/.test(
    hostname,
  );
}

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const url = new URL(req.url);
    const pathname = url.pathname;

    const isLocal =
      env.LOCAL_DEV === '1' &&
      (isLocalOrPrivateHost(url.hostname) ||
        url.hostname === 'gvcd.pcd.lol' ||
        url.hostname === 'cdk12.pcd.lol');
    const isHost =
      url.hostname === 'gvcd.pcd.lol' || (isLocal && url.hostname !== 'hs.localhost');
    const isPlayer =
      url.hostname === 'cdk12.pcd.lol' || (isLocal && url.hostname === 'hs.localhost');
    const isHttpLocal = isLocal && url.protocol === 'http:';

    if (!isHost && !isPlayer) {
      return fail('Sai cổng', 404);
    }

    if (!/^\/(api|ws)\//.test(pathname)) {
      const assetUrl = new URL(req.url);
      const isLocalPlayerPath =
        isLocal &&
        !isPlayer &&
        /^\/(player(?:\/|$)|[a-z0-9-]{2,32}\/[a-zA-Z0-9]{6}\/?$)/.test(pathname);
      assetUrl.pathname = isPlayer || isLocalPlayerPath ? '/player' : '/';
      return env.ASSETS.fetch(new Request(assetUrl, req));
    }

    const origin = req.headers.get('Origin');
    if (origin && origin !== url.origin) {
      let allowedLocalOrigin = false;
      if (isLocal) {
        try {
          allowedLocalOrigin = isLocalOrPrivateHost(new URL(origin).hostname);
        } catch {
          allowedLocalOrigin = false;
        }
      }
      if (!allowedLocalOrigin) {
        return fail('Sai nguồn yêu cầu', 403);
      }
    }

    const method = req.method.toUpperCase();

    try {
      if (pathname.startsWith('/ws/')) {
        if (req.headers.get('Upgrade')?.toLowerCase() !== 'websocket') {
          return fail('Cần WebSocket', 426);
        }
        const trimmedPath = pathname.replace(/\/+$/, '');
        const [, , role, rawParam1, rawParam2] = trimmedPath.split('/');
        let sessionId: string | null = null;

        if ((isPlayer || isLocal) && role === 'play' && rawParam1 && rawParam2) {
          const slug = rawParam1.toLowerCase();
          const code = rawParam2.toUpperCase();
          sessionId = await env.DB.prepare(
            'SELECT session_id FROM active_rooms WHERE room_key = ? AND expires_at > ?',
          )
            .bind(`${slug}:${code}`, Date.now())
            .first<string>('session_id');
        } else if (isHost && role === 'host' && rawParam1) {
          const owner = await identity(req, env.JWT_SECRET, isHttpLocal);
          if (owner) {
            sessionId = await env.DB.prepare(
              "SELECT s.id FROM lesson_sessions s JOIN classes c ON s.class_id = c.id WHERE s.id = ? AND c.teacher_id = ? AND s.status = 'active'",
            )
              .bind(rawParam1, owner)
              .first<string>('id');
          }
        }

        if (!sessionId) {
          return fail('Phòng không mở', 404);
        }

        const roomStub = env.ROOM.get(env.ROOM.idFromName(sessionId));
        return roomStub.fetch(`https://room/${role}`, {
          headers: req.headers,
        });
      }

      const roomMetaMatch = /^\/api\/rooms\/([^/]+)\/([^/]+)\/?$/.exec(pathname);
      if (roomMetaMatch && method === 'GET') {
        if (!isPlayer && !isHost) {
          return fail('Sai cổng', 404);
        }
        const slug = roomMetaMatch[1].toLowerCase();
        const code = roomMetaMatch[2].toUpperCase();
        if (!/^[a-z0-9-]{2,32}$/.test(slug) || !/^[A-Z2-9]{6}$/.test(code)) {
          return json({ open: false });
        }
        const doName = await env.DB.prepare(
          'SELECT do_name FROM active_rooms WHERE room_key = ? AND expires_at > ?',
        )
          .bind(`${slug}:${code}`, Date.now())
          .first<string>('do_name');

        if (!doName) {
          return json({ open: false });
        }

        const metaRes = await env.ROOM.get(
          env.ROOM.idFromName(doName),
        ).fetch('https://room/meta');
        if (!metaRes.ok) {
          return json({ open: false });
        }
        const meta = (await metaRes.json()) as {
          open: boolean;
          mode?: string;
          lessonTitle?: string;
        };
        if (!meta.open) {
          return json({ open: false });
        }
        return json({
          open: true,
          mode: meta.mode,
          lessonTitle: meta.lessonTitle,
        });
      }

      if (!isHost) {
        return fail('Sai cổng', 404);
      }

      if (pathname === '/api/config' && method === 'GET') {
        return json({ siteKey: isLocal ? '' : env.TURNSTILE_SITE_KEY });
      }

      const body =
        method === 'POST' || method === 'PATCH' ? await readJson(req) : {};

      if (method === 'POST' && (pathname === '/api/register' || pathname === '/api/login')) {
        const email = asTrimmedString(body.email).toLowerCase();
        const plainPassword = typeof body.password === 'string' ? body.password : '';
        if (
          !/^\S+@\S+\.\S+$/.test(email) ||
          email.length > 254 ||
          !plainPassword ||
          plainPassword.length > 256
        ) {
          return fail('Thông tin không hợp lệ', 400);
        }

        let teacherId: string;
        let displayName = '';

        if (pathname === '/api/register') {
          const name = asTrimmedString(body.name);
          const invite = asTrimmedString(body.invite);
          if (plainPassword.length < 10 || !name) {
            return fail('Cần tên và mật khẩu từ 10 ký tự', 400);
          }
          if (!isLocal) {
            if (
              !env.TEACHER_INVITE_CODE ||
              !constantTimeEqual(invite, env.TEACHER_INVITE_CODE)
            ) {
              return fail('Sai mã mời', 403);
            }
            const challenge = asTrimmedString(body.challenge);
            const passedTurnstile = await verifyTurnstile(
              env.TURNSTILE_SECRET,
              challenge,
              url.hostname,
            );
            if (!passedTurnstile) {
              return fail('Kiểm tra Turnstile thất bại', 403);
            }
          }

          teacherId = crypto.randomUUID();
          displayName = name.slice(0, 80);
          const hash = await password(plainPassword);
          await env.DB.prepare(
            'INSERT INTO teachers(id, email, display_name, password_hash, created_at) VALUES(?, ?, ?, ?, ?)',
          )
            .bind(teacherId, email, displayName, hash, Date.now())
            .run();
        } else {
          const teacherRow = await env.DB.prepare(
            'SELECT id, display_name, password_hash FROM teachers WHERE email = ?',
          )
            .bind(email)
            .first<{ id: string; display_name: string; password_hash: string }>();

          if (
            !teacherRow ||
            !(await verifyPassword(plainPassword, teacherRow.password_hash))
          ) {
            return fail('Sai thông tin đăng nhập', 401);
          }
          teacherId = teacherRow.id;
          displayName = teacherRow.display_name;
        }

        const jwt = await token(teacherId, env.JWT_SECRET);
        return json(
          { id: teacherId, email, displayName },
          200,
          { 'Set-Cookie': cookieHeader(jwt, isHttpLocal) },
        );
      }

      if (pathname === '/api/logout' && method === 'POST') {
        return json(
          { ok: true },
          200,
          { 'Set-Cookie': cookieHeader(null, isHttpLocal) },
        );
      }

      const teacherId = await identity(req, env.JWT_SECRET, isHttpLocal);
      if (!teacherId) {
        return fail('Cần đăng nhập', 401);
      }

      if (pathname === '/api/me' && method === 'GET') {
        const me = await env.DB.prepare(
          'SELECT id, email, display_name FROM teachers WHERE id = ?',
        )
          .bind(teacherId)
          .first<{ id: string; email: string; display_name: string }>();
        if (!me) {
          return fail('Tài khoản không tồn tại', 401);
        }
        return json({
          id: me.id,
          email: me.email,
          displayName: me.display_name,
        });
      }

      if (pathname === '/api/classes') {
        if (method === 'POST') {
          const slug = asTrimmedString(body.slug).toLowerCase();
          const name = asTrimmedString(body.name);
          const schoolYear = asTrimmedString(body.school_year) || '2026-2027';
          const defaultPlayMode =
            asTrimmedString(body.default_play_mode) || 'group';

          if (!/^[a-z0-9-]{2,32}$/.test(slug) || !name) {
            return fail('Kiểm tra tên lớp và slug', 400);
          }
          if (schoolYear.length < 4 || schoolYear.length > 32) {
            return fail('Năm học không hợp lệ', 400);
          }
          if (!['group', 'individual'].includes(defaultPlayMode)) {
            return fail('Chế độ chơi mặc định không hợp lệ', 400);
          }

          await env.DB.prepare(
            'INSERT INTO classes(id, teacher_id, slug, name, school_year, default_play_mode, created_at) VALUES(?, ?, ?, ?, ?, ?, ?)',
          )
            .bind(
              crypto.randomUUID(),
              teacherId,
              slug,
              name.slice(0, 100),
              schoolYear,
              defaultPlayMode,
              Date.now(),
            )
            .run();
        } else if (method !== 'GET') {
          return fail('Phương thức không hỗ trợ', 405);
        }

        const classesResult = await env.DB.prepare(
          'SELECT id, slug, name, school_year, default_play_mode, created_at FROM classes WHERE teacher_id = ? ORDER BY created_at',
        )
          .bind(teacherId)
          .all();
        return json(classesResult.results);
      }

      const classDetailMatch = /^\/api\/classes\/([^/]+)$/.exec(pathname);
      if (classDetailMatch) {
        const classId = classDetailMatch[1];
        const existingClass = await env.DB.prepare(
          'SELECT id, slug, name, school_year, default_play_mode, created_at FROM classes WHERE id = ? AND teacher_id = ?',
        )
          .bind(classId, teacherId)
          .first<{
            id: string;
            slug: string;
            name: string;
            school_year: string;
            default_play_mode: string;
            created_at: number;
          }>();

        if (!existingClass) {
          return fail('Không tìm thấy lớp', 404);
        }

        if (method === 'PATCH') {
          const nextName =
            body.name !== undefined
              ? asTrimmedString(body.name)
              : existingClass.name;
          const nextYear =
            body.school_year !== undefined
              ? asTrimmedString(body.school_year)
              : existingClass.school_year;
          const nextMode =
            body.default_play_mode !== undefined
              ? asTrimmedString(body.default_play_mode)
              : existingClass.default_play_mode;

          if (!nextName || nextName.length > 100) {
            return fail('Tên lớp không hợp lệ', 400);
          }
          if (!nextYear || nextYear.length < 4 || nextYear.length > 32) {
            return fail('Năm học không hợp lệ', 400);
          }
          if (!['group', 'individual'].includes(nextMode)) {
            return fail('Chế độ chơi mặc định không hợp lệ', 400);
          }

          await env.DB.prepare(
            'UPDATE classes SET name = ?, school_year = ?, default_play_mode = ? WHERE id = ? AND teacher_id = ?',
          )
            .bind(nextName, nextYear, nextMode, classId, teacherId)
            .run();

          return json({
            ...existingClass,
            name: nextName,
            school_year: nextYear,
            default_play_mode: nextMode,
          });
        }

        if (method === 'DELETE') {
          await env.DB.prepare(
            'DELETE FROM classes WHERE id = ? AND teacher_id = ?',
          )
            .bind(classId, teacherId)
            .run();
          return json({ ok: true, id: classId });
        }

        return fail('Phương thức không hỗ trợ', 405);
      }

      const subMatch =
        /^\/api\/classes\/([^/]+)\/(history|sessions|projector-sessions)$/.exec(
          pathname,
        );
      if (!subMatch) {
        return fail('Không tìm thấy', 404);
      }

      const [, targetClassId, action] = subMatch;
      const ownedClass = await env.DB.prepare(
        'SELECT slug FROM classes WHERE id = ? AND teacher_id = ?',
      )
        .bind(targetClassId, teacherId)
        .first<{ slug: string }>();

      if (!ownedClass) {
        return fail('Không tìm thấy lớp', 404);
      }

      if (action === 'history' && method === 'GET') {
        const history = await env.DB.prepare(
          'SELECT * FROM lesson_sessions WHERE class_id = ? ORDER BY started_at DESC',
        )
          .bind(targetClassId)
          .all();
        return json(history.results);
      }

      if (action === 'sessions' && method === 'POST') {
        const lessonId = asTrimmedString(body.lesson);
        const playMode = asTrimmedString(body.mode);
        if (!Object.hasOwn(lessons, lessonId) || !['group', 'individual'].includes(playMode)) {
          return fail('Sai tiết hoặc chế độ', 400);
        }

        const sessionId = crypto.randomUUID();
        const code = generateRoomCode();
        const now = Date.now();
        const roomStub = env.ROOM.get(env.ROOM.idFromName(sessionId));

        await roomStub.fetch('https://room/init', {
          method: 'POST',
          body: JSON.stringify({ id: sessionId, lesson: lessonId, mode: playMode }),
        });

        await env.DB.batch([
          env.DB.prepare(
            "INSERT INTO lesson_sessions(id, class_id, teacher_id, lesson_id, room_code, mode, status, started_at) VALUES(?, ?, ?, ?, ?, 'phone_qr', 'active', ?)",
          ).bind(sessionId, targetClassId, teacherId, lessonId, code, now),
          env.DB.prepare(
            'INSERT INTO active_rooms(room_key, session_id, do_name, expires_at) VALUES(?, ?, ?, ?)',
          ).bind(`${ownedClass.slug}:${code}`, sessionId, sessionId, now + 86400000),
        ]);

        return json({ id: sessionId, code, slug: ownedClass.slug, mode: playMode });
      }

      if (action === 'projector-sessions' && method === 'POST') {
        const lessonId = asTrimmedString(body.lesson);
        if (!Object.hasOwn(lessons, lessonId)) {
          return fail('Mã tiết học không hợp lệ', 400);
        }

        const participantCount =
          typeof body.participantCount === 'number' &&
          Number.isInteger(body.participantCount) &&
          body.participantCount >= 0
            ? body.participantCount
            : 0;
        const startedAt =
          typeof body.startedAt === 'number' && body.startedAt > 0
            ? body.startedAt
            : Date.now();
        const summaryObj =
          body.summary && typeof body.summary === 'object' && !Array.isArray(body.summary)
            ? body.summary
            : { rounds: [] };

        const sessionId = crypto.randomUUID();
        const now = Date.now();
        await env.DB.prepare(
          "INSERT INTO lesson_sessions(id, class_id, teacher_id, lesson_id, room_code, mode, status, participant_count, summary_json, started_at, ended_at) VALUES(?, ?, ?, ?, 'LOCAL', 'projector_direct', 'completed', ?, ?, ?, ?)",
        )
          .bind(
            sessionId,
            targetClassId,
            teacherId,
            lessonId,
            participantCount,
            JSON.stringify(summaryObj),
            startedAt,
            now,
          )
          .run();

        return json({
          id: sessionId,
          lessonId,
          mode: 'projector_direct',
          status: 'completed',
        });
      }

      return fail('Không tìm thấy', 404);
    } catch (error) {
      if (error instanceof HttpError) {
        return fail(error.message, error.status);
      }
      if (String(error).includes('UNIQUE')) {
        return fail('Địa chỉ đã được sử dụng', 409);
      }
      console.error(String(error));
      return fail('Yêu cầu thất bại', 400);
    }
  },
};
