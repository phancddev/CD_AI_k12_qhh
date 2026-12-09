const enc = new TextEncoder();
const dec = new TextDecoder();

export const JWT_TTL_SECONDS = 28800; // 8 hours

function toBase64Url(input: ArrayBuffer | Uint8Array): string {
  const bytes = input instanceof Uint8Array ? input : new Uint8Array(input);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
}

function fromBase64Url(encoded: string): Uint8Array {
  const padded = encoded.replace(/-/g, '+').replace(/_/g, '/');
  const mod = padded.length % 4;
  const normalized = mod === 0 ? padded : padded + '='.repeat(4 - mod);
  return Uint8Array.from(atob(normalized), (ch) => ch.charCodeAt(0));
}

function asArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  return copy.buffer;
}

/**
 * Constant-time string comparison. Uses `crypto.subtle.timingSafeEqual` on Cloudflare Workers
 * and falls back to a constant-time XOR loop on Node.js test environments.
 */
export function constantTimeEqual(a: string, b: string): boolean {
  const bufA = enc.encode(a);
  const bufB = enc.encode(b);
  if (bufA.byteLength !== bufB.byteLength) {
    return false;
  }

  const subtle = crypto.subtle as unknown as {
    timingSafeEqual?: (x: ArrayBufferView, y: ArrayBufferView) => boolean;
  };
  if (subtle && typeof subtle.timingSafeEqual === 'function') {
    return subtle.timingSafeEqual(bufA, bufB);
  }

  let diff = 0;
  for (let i = 0; i < bufA.byteLength; i += 1) {
    diff |= bufA[i] ^ bufB[i];
  }
  return diff === 0;
}

export async function password(
  value: string,
  salt = toBase64Url(crypto.getRandomValues(new Uint8Array(16))),
): Promise<string> {
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(value),
    'PBKDF2',
    false,
    ['deriveBits'],
  );
  const bits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      hash: 'SHA-256',
      salt: asArrayBuffer(fromBase64Url(salt)),
      iterations: 100000,
    },
    key,
    256,
  );
  return `${salt}:${toBase64Url(bits)}`;
}

export async function verifyPassword(
  plainText: string,
  storedHash: string,
): Promise<boolean> {
  const parts = storedHash.split(':');
  if (parts.length !== 2 || !parts[0] || !parts[1]) {
    return false;
  }
  try {
    const computed = await password(plainText, parts[0]);
    return constantTimeEqual(computed, storedHash);
  } catch {
    return false;
  }
}

const JWT_HEADER = toBase64Url(enc.encode('{"alg":"HS256","typ":"JWT"}'));

function importHmacKey(secret: string): Promise<CryptoKey> {
  if (!secret || secret.length < 32) {
    throw new Error('JWT secret không hợp lệ (tối thiểu 32 ký tự)');
  }
  return crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify'],
  );
}

export async function token(id: string, secret: string): Promise<string> {
  const exp = Math.floor(Date.now() / 1000) + JWT_TTL_SECONDS;
  const payload = `${JWT_HEADER}.${toBase64Url(enc.encode(JSON.stringify({ sub: id, exp })))}`;
  const key = await importHmacKey(secret);
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(payload));
  return `${payload}.${toBase64Url(sig)}`;
}

function parseCookies(headerValue: string): Record<string, string> {
  const cookies: Record<string, string> = Object.create(null);
  if (!headerValue) {
    return cookies;
  }
  for (const part of headerValue.split(';')) {
    const idx = part.indexOf('=');
    if (idx <= 0) {
      continue;
    }
    const name = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (name) {
      cookies[name] = val;
    }
  }
  return cookies;
}

export function cookieHeader(jwt: string | null, isHttpLocal: boolean): string {
  const maxAge = jwt ? JWT_TTL_SECONDS : 0;
  const value = jwt ?? '';
  if (isHttpLocal) {
    return `gv_dev=${value}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}`;
  }
  return `__Host-gv=${value}; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=${maxAge}`;
}

export async function identity(
  req: Request,
  secret: string,
  allowLocalCookie = false,
): Promise<string | null> {
  try {
    const cookies = parseCookies(req.headers.get('Cookie') || '');
    const rawJwt =
      cookies['__Host-gv'] || (allowLocalCookie ? cookies['gv_dev'] : '') || '';
    if (!rawJwt) {
      return null;
    }
    const parts = rawJwt.split('.');
    if (parts.length !== 3) {
      return null;
    }
    const [hdr, payload, sig] = parts;
    if (hdr !== JWT_HEADER || !payload || !sig) {
      return null;
    }
    const key = await importHmacKey(secret);
    const ok = await crypto.subtle.verify(
      'HMAC',
      key,
      asArrayBuffer(fromBase64Url(sig)),
      enc.encode(`${hdr}.${payload}`),
    );
    if (!ok) {
      return null;
    }
    const claims = JSON.parse(dec.decode(fromBase64Url(payload))) as {
      sub?: unknown;
      exp?: unknown;
    };
    if (
      typeof claims.sub !== 'string' ||
      typeof claims.exp !== 'number' ||
      claims.exp <= Date.now() / 1000
    ) {
      return null;
    }
    return claims.sub;
  } catch {
    return null;
  }
}
