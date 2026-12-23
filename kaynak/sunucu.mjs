// Yedek yol: aynı ev/ağ için küçük sunucu.  node sunucu.mjs [kapı]
// Yalnız OYNA.html dosyasını verir ve iki oyuncunun mesajlarını birbirine aktarır.
import http from 'http'; import fs from 'fs'; import path from 'path'; import os from 'os'; import { fileURLToPath } from 'url'; import { WebSocketServer } from 'ws';
const DOSYA = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'OYNA.html'); const KAPI = +process.argv[2] || 8123;
const s = http.createServer((q, y) => {
  if (q.method !== 'GET' || !/^\/(\?|$)/.test(q.url)) { y.writeHead(404); return y.end(); }
  y.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' }); fs.createReadStream(DOSYA).on('error', () => y.end('OYNA.html bulunamadı')).pipe(y);
});
const w = new WebSocketServer({ server: s, path: '/ag', maxPayload: 65536 }); const odalar = new Map();
w.on('connection', (c, q) => {
  const u = new URL(q.url, 'http://x'); const kod = (u.searchParams.get('oda') || '').slice(0, 12); const host = u.searchParams.get('host') === '1'; const ben = host ? 0 : 1;
  if (!kod || odalar.size > 200) return c.close();
  let o = odalar.get(kod); if (!o) { if (!host) { c.send('!bulunamadi'); return c.close(); } odalar.set(kod, (o = [null, null])); }
  if (o[ben]?.readyState === 1) { c.send('!dolu'); return c.close(); }
  o[ben] = c; const es = () => o[1 - ben]; if (es()?.readyState === 1) { c.send('!var'); es().send('!var'); }
  c.on('message', (d, ikili) => { if (!ikili && es()?.readyState === 1) es().send(d.toString()); }); c.on('error', () => {});
  c.on('close', () => { if (o[ben] === c) o[ben] = null; if (es()?.readyState === 1) es().send('!yok'); else odalar.delete(kod); });
});
s.listen(KAPI, () => { console.log(`Bu bilgisayar : http://localhost:${KAPI}`); for (const l of Object.values(os.networkInterfaces()).flat()) if (l.family === 'IPv4' && !l.internal) console.log(`Aynı ağdan    : http://${l.address}:${KAPI}`); });
