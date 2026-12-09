import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import worker from '../worker/index';
import {
  constantTimeEqual,
  cookieHeader,
  identity,
  password,
  token,
  verifyPassword,
} from '../worker/auth';

const SECRET = 'super-secret-jwt-key-with-at-least-32-chars!!';

interface MockRow {
  [key: string]: any;
}

class MockD1 {
  teachers: MockRow[] = [];
  classes: MockRow[] = [];
  lesson_sessions: MockRow[] = [];
  active_rooms: MockRow[] = [];

  prepare(sql: string) {
    const db = this;
    let params: any[] = [];
    const stmt = {
      bind(...args: any[]) {
        params = args;
        return stmt;
      },
      async run() {
        const s = sql.trim();
        if (s.startsWith('INSERT INTO teachers')) {
          if (db.teachers.some((t) => t.email === params[1])) {
            throw new Error('UNIQUE constraint failed: teachers.email');
          }
          db.teachers.push({
            id: params[0],
            email: params[1],
            display_name: params[2],
            password_hash: params[3],
            created_at: params[4],
          });
        } else if (s.startsWith('INSERT INTO classes')) {
          if (db.classes.some((c) => c.slug === params[2])) {
            throw new Error('UNIQUE constraint failed: classes.slug');
          }
          db.classes.push({
            id: params[0],
            teacher_id: params[1],
            slug: params[2],
            name: params[3],
            school_year: params[4],
            default_play_mode: params[5],
            created_at: params[6],
          });
        } else if (s.startsWith('UPDATE classes SET name = ?')) {
          const target = db.classes.find(
            (c) => c.id === params[3] && c.teacher_id === params[4],
          );
          if (target) {
            target.name = params[0];
            target.school_year = params[1];
            target.default_play_mode = params[2];
          }
        } else if (s.startsWith('DELETE FROM classes')) {
          db.classes = db.classes.filter(
            (c) => !(c.id === params[0] && c.teacher_id === params[1]),
          );
        } else if (s.startsWith('INSERT INTO lesson_sessions') && s.includes("'projector_direct'")) {
          db.lesson_sessions.push({
            id: params[0],
            class_id: params[1],
            teacher_id: params[2],
            lesson_id: params[3],
            room_code: 'LOCAL',
            mode: 'projector_direct',
            status: 'completed',
            participant_count: params[4],
            summary_json: params[5],
            started_at: params[6],
            ended_at: params[7],
          });
        } else if (s.startsWith('INSERT INTO lesson_sessions')) {
          db.lesson_sessions.push({
            id: params[0],
            class_id: params[1],
            teacher_id: params[2],
            lesson_id: params[3],
            room_code: params[4],
            mode: 'phone_qr',
            status: 'active',
            participant_count: 0,
            summary_json: null,
            started_at: params[5],
          });
        } else if (s.startsWith('INSERT INTO active_rooms')) {
          db.active_rooms.push({
            room_key: params[0],
            session_id: params[1],
            do_name: params[2],
            expires_at: params[3],
          });
        }
        return { success: true };
      },
      async first<T = any>(col?: string): Promise<T | null> {
        const res = await stmt.all();
        const row = res.results[0];
        if (!row) return null;
        return (col ? row[col] : row) as T;
      },
      async all() {
        const s = sql.trim();
        let results: MockRow[] = [];
        if (s.includes('FROM teachers WHERE email = ?')) {
          results = db.teachers.filter((t) => t.email === params[0]);
        } else if (s.includes('FROM teachers WHERE id = ?')) {
          results = db.teachers.filter((t) => t.id === params[0]);
        } else if (s.includes('FROM classes WHERE teacher_id = ?')) {
          results = db.classes.filter((c) => c.teacher_id === params[0]);
        } else if (s.includes('FROM classes WHERE id = ? AND teacher_id = ?')) {
          results = db.classes.filter(
            (c) => c.id === params[0] && c.teacher_id === params[1],
          );
        } else if (s.includes('FROM lesson_sessions WHERE class_id = ?')) {
          results = db.lesson_sessions.filter((l) => l.class_id === params[0]);
        } else if (s.includes('FROM active_rooms WHERE room_key = ?')) {
          results = db.active_rooms.filter(
            (r) => r.room_key === params[0] && r.expires_at > params[1],
          );
        } else if (s.includes('FROM lesson_sessions s JOIN classes c')) {
          results = db.lesson_sessions.filter((sess) => {
            const cls = db.classes.find((c) => c.id === sess.class_id);
            return (
              sess.id === params[0] &&
              cls?.teacher_id === params[1] &&
              sess.status === 'active'
            );
          });
        }
        return { results };
      },
    };
    return stmt;
  }

  async batch(stmts: any[]) {
    const out = [];
    for (const s of stmts) {
      out.push(await s.run());
    }
    return out;
  }
}

function createEnv(db: MockD1, overrides: Record<string, any> = {}) {
  const roomMeta = new Map<string, any>();
  return {
    DB: db as unknown as D1Database,
    ROOM: {
      idFromName: (name: string) => name as unknown as DurableObjectId,
      get: (id: DurableObjectId) => ({
        async fetch(url: string | Request, init?: RequestInit) {
          const u = new URL(typeof url === 'string' ? url : url.url);
          if (u.pathname === '/init' && init?.body) {
            const body = JSON.parse(String(init.body));
            roomMeta.set(String(id), {
              open: true,
              mode: body.mode,
              lesson: body.lesson,
              lessonTitle: 'Tiết 1. Quyền kiểm soát của con người trong dự án và hệ thống AI',
            });
            return new Response('ok');
          }
          if (u.pathname === '/meta') {
            const meta = roomMeta.get(String(id));
            return meta
              ? Response.json(meta)
              : new Response('not found', { status: 404 });
          }
          return Response.json({ forwardedRole: u.pathname.slice(1), roomId: String(id) });
        },
      }),
    } as unknown as DurableObjectNamespace,
    ASSETS: {
      fetch: async (req: Request) =>
        new Response(`ASSET:${new URL(req.url).pathname}`, { status: 200 }),
    } as unknown as Fetcher,
    JWT_SECRET: SECRET,
    TEACHER_INVITE_CODE: 'INVITE-2026',
    TURNSTILE_SECRET: 'turnstile-secret',
    TURNSTILE_SITE_KEY: 'site-key',
    ...overrides,
  };
}

describe('Auth utilities & Subdomain Routing (worker/auth.ts, worker/index.ts)', () => {
  it('hashes and verifies passwords with PBKDF2-SHA256 & constantTimeEqual', async () => {
    assert.equal(constantTimeEqual('abc', 'abc'), true);
    assert.equal(constantTimeEqual('abc', 'abd'), false);
    assert.equal(constantTimeEqual('abc', 'abcd'), false);

    const hash = await password('MatKhauGV2026!');
    assert.equal(await verifyPassword('MatKhauGV2026!', hash), true);
    assert.equal(await verifyPassword('MatKhauSai', hash), false);
  });

  it('builds __Host-gv cookie without Domain= in prod and restricts gv_dev to local HTTP', async () => {
    const prodCookie = cookieHeader('abc.def.ghi', false);
    assert.match(prodCookie, /^__Host-gv=abc\.def\.ghi;/);
    assert.match(prodCookie, /Secure;/);
    assert.match(prodCookie, /HttpOnly;/);
    assert.match(prodCookie, /SameSite=Lax;/);
    assert.equal(prodCookie.includes('Domain='), false);

    const localCookie = cookieHeader('abc.def.ghi', true);
    assert.match(localCookie, /^gv_dev=abc\.def\.ghi;/);
    assert.equal(localCookie.includes('Secure'), false);

    const jwt = await token('teacher-1', SECRET);
    const reqLocalCookie = new Request('https://gvcd.pcd.lol/api/me', {
      headers: { Cookie: `gv_dev=${jwt}` },
    });
    assert.equal(await identity(reqLocalCookie, SECRET, false), null);
    assert.equal(await identity(reqLocalCookie, SECRET, true), 'teacher-1');

    const reqProdCookie = new Request('https://gvcd.pcd.lol/api/me', {
      headers: { Cookie: `__Host-gv=${jwt}` },
    });
    assert.equal(await identity(reqProdCookie, SECRET, false), 'teacher-1');
  });

  it('routes subdomains strictly and enforces Turnstile + invite code on production register', async () => {
    const db = new MockD1();
    const env = createEnv(db);

    const hostAsset = await worker.fetch(new Request('https://gvcd.pcd.lol/launch?lesson=tiet_01'), env);
    assert.equal(await hostAsset.text(), 'ASSET:/');

    const playerAsset = await worker.fetch(new Request('https://cdk12.pcd.lol/hoasinh/K8M4P2'), env);
    assert.equal(await playerAsset.text(), 'ASSET:/player');

    const blockedApi = await worker.fetch(new Request('https://cdk12.pcd.lol/api/classes'), env);
    assert.equal(blockedApi.status, 404);

    // Wrong invite code -> 403
    const badInvite = await worker.fetch(
      new Request('https://gvcd.pcd.lol/api/register', {
        method: 'POST',
        body: JSON.stringify({
          email: 'gv1@school.edu.vn',
          password: 'Password1234!',
          name: 'Cô Hoa',
          invite: 'WRONG',
        }),
      }),
      env,
    );
    assert.equal(badInvite.status, 403);

    // Valid invite + mocked Turnstile success
    const origFetch = globalThis.fetch;
    globalThis.fetch = async () =>
      Response.json({ success: true, hostname: 'gvcd.pcd.lol' });
    try {
      const okReg = await worker.fetch(
        new Request('https://gvcd.pcd.lol/api/register', {
          method: 'POST',
          body: JSON.stringify({
            email: 'gv1@school.edu.vn',
            password: 'Password1234!',
            name: 'Cô Hoa',
            invite: 'INVITE-2026',
            challenge: 'turnstile-ok',
          }),
        }),
        env,
      );
      assert.equal(okReg.status, 200);
      const setCookie = okReg.headers.get('Set-Cookie') || '';
      assert.match(setCookie, /^__Host-gv=/);
      assert.equal(setCookie.includes('Domain='), false);
    } finally {
      globalThis.fetch = origFetch;
    }
  });

  it('enforces teacher_id isolation across classes, history, WS host, and supports empty-body logout + room meta', async () => {
    const db = new MockD1();
    const env = createEnv(db, { LOCAL_DEV: '1' });

    const regA = await worker.fetch(
      new Request('http://gv.localhost/api/register', {
        method: 'POST',
        body: JSON.stringify({
          email: 'a@gv.vn',
          password: 'Password1234!',
          name: 'Thầy A',
        }),
      }),
      env,
    );
    const cookieA = (regA.headers.get('Set-Cookie') || '').split(';')[0];

    const regB = await worker.fetch(
      new Request('http://gv.localhost/api/register', {
        method: 'POST',
        body: JSON.stringify({
          email: 'b@gv.vn',
          password: 'Password1234!',
          name: 'Cô B',
        }),
      }),
      env,
    );
    const cookieB = (regB.headers.get('Set-Cookie') || '').split(';')[0];

    // Check /api/me
    const meRes = await worker.fetch(
      new Request('http://gv.localhost/api/me', { headers: { Cookie: cookieA } }),
      env,
    );
    assert.equal(meRes.status, 200);
    assert.equal(((await meRes.json()) as any).displayName, 'Thầy A');

    // Empty-body logout works cleanly
    const logoutRes = await worker.fetch(
      new Request('http://gv.localhost/api/logout', {
        method: 'POST',
        headers: { Cookie: cookieA },
      }),
      env,
    );
    assert.equal(logoutRes.status, 200);
    assert.match(logoutRes.headers.get('Set-Cookie') || '', /Max-Age=0/);

    // Invalid numeric name does not crash with .slice is not a function
    const badClass = await worker.fetch(
      new Request('http://gv.localhost/api/classes', {
        method: 'POST',
        headers: { Cookie: cookieA },
        body: JSON.stringify({ name: 12345, slug: '12a1' }),
      }),
      env,
    );
    assert.equal(badClass.status, 400);

    // Teacher A creates class
    const createCls = await worker.fetch(
      new Request('http://gv.localhost/api/classes', {
        method: 'POST',
        headers: { Cookie: cookieA },
        body: JSON.stringify({
          name: '12 Hóa Sinh',
          slug: 'hoasinh',
          school_year: '2026-2027',
          default_play_mode: 'individual',
        }),
      }),
      env,
    );
    assert.equal(createCls.status, 200);
    const classesA = (await createCls.json()) as any[];
    assert.equal(classesA.length, 1);
    const classId = classesA[0].id;

    // Teacher B cannot read/update/delete Teacher A's class
    for (const [method, suffix] of [
      ['GET', `/${classId}/history`],
      ['PATCH', `/${classId}`],
      ['DELETE', `/${classId}`],
    ] as const) {
      const res = await worker.fetch(
        new Request(`http://gv.localhost/api/classes${suffix}`, {
          method,
          headers: { Cookie: cookieB },
          body: method === 'PATCH' ? JSON.stringify({ name: 'Hack' }) : undefined,
        }),
        env,
      );
      assert.equal(res.status, 404);
    }

    // Teacher A starts QR session and projector session
    const sessRes = await worker.fetch(
      new Request(`http://gv.localhost/api/classes/${classId}/sessions`, {
        method: 'POST',
        headers: { Cookie: cookieA },
        body: JSON.stringify({ lesson: 'tiet_01', mode: 'individual' }),
      }),
      env,
    );
    const sess = (await sessRes.json()) as { id: string; code: string; slug: string };
    assert.equal(sess.code.length, 6);

    // Teacher B cannot connect to Teacher A's /ws/host/:sessionId
    const hijackWs = await worker.fetch(
      new Request(`http://gv.localhost/ws/host/${sess.id}`, {
        headers: { Cookie: cookieB, Upgrade: 'websocket' },
      }),
      env,
    );
    assert.equal(hijackWs.status, 404);

    // Player GET /api/rooms/:slug/:code normalizes case
    const metaRes = await worker.fetch(
      new Request(`http://hs.localhost/api/rooms/HoaSinh/${sess.code.toLowerCase()}`),
      env,
    );
    const meta = (await metaRes.json()) as any;
    assert.equal(meta.open, true);
    assert.equal(meta.mode, 'individual');
    assert.match(meta.lessonTitle, /Tiết 1/);

    // Player WS path normalization (trailing slash + lowercase code)
    const playWs = await worker.fetch(
      new Request(`http://hs.localhost/ws/play/HoaSinh/${sess.code.toLowerCase()}/`, {
        headers: { Upgrade: 'websocket' },
      }),
      env,
    );
    assert.equal(playWs.status, 200);
    assert.deepEqual(await playWs.json(), {
      forwardedRole: 'play',
      roomId: sess.id,
    });

    // Teacher A saves projector_direct session
    const projRes = await worker.fetch(
      new Request(`http://gv.localhost/api/classes/${classId}/projector-sessions`, {
        method: 'POST',
        headers: { Cookie: cookieA },
        body: JSON.stringify({
          lesson: 'tiet_01',
          participantCount: 1,
          summary: { rounds: [{ id: 't1_warmup_1', count: 1, points: 1 }] },
        }),
      }),
      env,
    );
    assert.equal(projRes.status, 200);
    assert.equal(((await projRes.json()) as any).mode, 'projector_direct');

    // Teacher A updates & deletes own class
    const patchRes = await worker.fetch(
      new Request(`http://gv.localhost/api/classes/${classId}`, {
        method: 'PATCH',
        headers: { Cookie: cookieA },
        body: JSON.stringify({ name: '12 Hóa Sinh Nâng cao' }),
      }),
      env,
    );
    assert.equal(((await patchRes.json()) as any).name, '12 Hóa Sinh Nâng cao');

    const delRes = await worker.fetch(
      new Request(`http://gv.localhost/api/classes/${classId}`, {
        method: 'DELETE',
        headers: { Cookie: cookieA },
      }),
      env,
    );
    assert.equal(((await delRes.json()) as any).ok, true);
  });

  it('allows Tailscale/LAN host & player paths when LOCAL_DEV=1 and blocks when disabled', async () => {
    const db = new MockD1();
    const envLocal = createEnv(db, { LOCAL_DEV: '1' });
    const envProd = createEnv(db);

    const tsHost = await worker.fetch(
      new Request('http://100.68.188.116:8787/'),
      envLocal,
    );
    assert.equal(tsHost.status, 200);
    assert.equal(await tsHost.text(), 'ASSET:/');

    const tsPlayerManual = await worker.fetch(
      new Request('http://100.68.188.116:8787/player'),
      envLocal,
    );
    assert.equal(tsPlayerManual.status, 200);
    assert.equal(await tsPlayerManual.text(), 'ASSET:/player');

    const tsPlayerRoom = await worker.fetch(
      new Request('http://100.68.188.116:8787/hoasinh/K8M4P2'),
      envLocal,
    );
    assert.equal(tsPlayerRoom.status, 200);
    assert.equal(await tsPlayerRoom.text(), 'ASSET:/player');

    const blockedInProd = await worker.fetch(
      new Request('http://100.68.188.116:8787/'),
      envProd,
    );
    assert.equal(blockedInProd.status, 404);

    // Wrangler dev synthetic route host (gvcd.pcd.lol) with LOCAL_DEV=1
    const synthPlayer = await worker.fetch(
      new Request('http://gvcd.pcd.lol/player'),
      envLocal,
    );
    assert.equal(await synthPlayer.text(), 'ASSET:/player');

    const synthPlayerRoom = await worker.fetch(
      new Request('http://gvcd.pcd.lol/hoasinh/K8M4P2'),
      envLocal,
    );
    assert.equal(await synthPlayerRoom.text(), 'ASSET:/player');

    const prodPlayerPathOnHost = await worker.fetch(
      new Request('https://gvcd.pcd.lol/hoasinh/K8M4P2'),
      envProd,
    );
    assert.equal(await prodPlayerPathOnHost.text(), 'ASSET:/');

    const synthOriginAllowed = await worker.fetch(
      new Request('http://gvcd.pcd.lol/api/config', {
        headers: { Origin: 'http://100.68.188.116:8787' },
      }),
      envLocal,
    );
    assert.equal(synthOriginAllowed.status, 200);
  });
});
