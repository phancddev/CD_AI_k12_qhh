import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, posix } from 'node:path';

/**
 * Recursively collects relative URLs for all regular files under `dir`.
 * @param {string} dir
 * @param {string} urlPrefix
 * @returns {string[]}
 */
function collectFiles(dir, urlPrefix) {
  if (!existsSync(dir)) {
    return [];
  }
  const entries = readdirSync(dir, { withFileTypes: true });
  const collected = [];
  for (const entry of entries) {
    const diskPath = join(dir, entry.name);
    const webPath = posix.join(urlPrefix, entry.name);
    if (entry.isDirectory()) {
      collected.push(...collectFiles(diskPath, webPath));
    } else if (entry.isFile()) {
      collected.push(webPath);
    }
  }
  return collected.sort();
}

const distDir = 'dist';
const assetFiles = collectFiles(join(distDir, 'assets'), '/assets');
const precacheFiles = [
  '/index.html',
  '/manifest.webmanifest',
  '/icon.svg',
  ...assetFiles,
];

const hasher = createHash('sha256');
for (const file of precacheFiles) {
  hasher.update(file);
  hasher.update(readFileSync(join(distDir, file)));
}
const cacheName = `ai12-${hasher.digest('hex').slice(0, 16)}`;

const swSource = `const CACHE_NAME = ${JSON.stringify(cacheName)};
const FILES = ${JSON.stringify(precacheFiles, null, 2)};

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(FILES))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith('ai12-') && key !== CACHE_NAME)
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  if (
    url.origin !== location.origin ||
    event.request.method !== 'GET' ||
    /^\\/(api|ws)\\//.test(url.pathname)
  ) {
    return;
  }

  if (event.request.mode === 'navigate' || FILES.includes(url.pathname)) {
    const cacheKey = event.request.mode === 'navigate' ? '/index.html' : url.pathname;
    event.respondWith(
      caches.open(CACHE_NAME).then(async (cache) => {
        const cached = await cache.match(cacheKey);
        if (cached) {
          return cached;
        }
        return fetch(event.request);
      }),
    );
  }
});
`;

writeFileSync(join(distDir, 'sw.js'), swSource, 'utf8');
