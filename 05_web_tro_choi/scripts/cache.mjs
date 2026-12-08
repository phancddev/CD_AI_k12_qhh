import {readdirSync,writeFileSync,readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
const files=['/index.html','/manifest.webmanifest',...readdirSync('dist/assets').map(f=>'/assets/'+f)]
const version='ai12-'+createHash('sha256').update(files.map(f=>readFileSync('dist'+f)).join('')).digest('hex').slice(0,16)
writeFileSync('dist/sw.js',`const cacheName=${JSON.stringify(version)},files=${JSON.stringify(files)};
self.addEventListener('install',e=>e.waitUntil(caches.open(cacheName).then(c=>c.addAll(files)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('ai12-')&&k!==cacheName).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(u.origin!==location.origin||e.request.method!=='GET'||/^\\/(api|ws)\\//.test(u.pathname))return;
if(e.request.mode==='navigate'||files.includes(u.pathname))e.respondWith(caches.open(cacheName).then(c=>c.match(e.request.mode==='navigate'?'/index.html':u.pathname)).then(r=>r||fetch(e.request)));});`)
