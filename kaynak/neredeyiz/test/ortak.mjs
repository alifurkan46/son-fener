import { chromium, devices } from 'playwright-core'; import http from 'http'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
export const yer = path.dirname(fileURLToPath(import.meta.url)), CIK = path.join(yer, '../cikti'); fs.mkdirSync(CIK, { recursive: true });
export const HTML = path.join(CIK, 'n.html'); export const bekle = (ms) => new Promise((r) => setTimeout(r, ms)); export { devices };
export const sunucu = () => new Promise((r) => { const s = http.createServer((q, c) => { c.setHeader('content-type', 'text/html; charset=utf-8'); c.end(fs.readFileSync(HTML)); }); s.listen(0, '127.0.0.1', () => r({ adres: `http://127.0.0.1:${s.address().port}/`, kapat: () => { s.closeAllConnections?.(); s.close(); } })); });
export const tarayici = (ek = []) => chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio', '--autoplay-policy=no-user-gesture-required', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--use-angle=d3d11', ...ek] });
export const hatalar = [];
export async function sayfa(b, ad, adres, o = {}) { const p = await b.newPage(); if (o.boy) await p.setViewportSize(o.boy); p.on('pageerror', (e) => hatalar.push(ad + ' SAYFA ' + e.message.slice(0, 300))); p.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') hatalar.push(ad + ' ' + m.text().slice(0, 200)); }); await p.goto(adres); return p; }
export const cek = (p, ad) => p.screenshot({ path: path.join(CIK, ad + '.jpg'), type: 'jpeg', quality: 82 });
export const asama = (p, a, ms = 40000) => p.waitForFunction((x) => x.includes(__nrd.s?.asama), [a].flat(), { timeout: ms, polling: 100 });
// Haritada verilen boylam/enleme gerçek fare tıklaması yapar.
export async function tikla(p, [x, y]) { const k = p.locator('.mini-harita'); await k.hover(); await bekle(350); await p.evaluate(async () => { await __nrd.harita.hazir; __nrd.harita.boyut(); }); const n = await p.evaluate(([a, b]) => { const h = __nrd.harita, r = h.kok.getBoundingClientRect(), q = h.m.project([a, b]); return [r.left + h.kok.clientLeft + q.x, r.top + h.kok.clientTop + q.y]; }, [x, y]); await p.mouse.click(...n); await bekle(200); }
export const dogru = (p) => p.evaluate(() => { const k = __nrd.KONUM.get(__nrd.s.konum); return [k.x, k.y]; });
