// Menülerde klavye okları ve oyun koluyla gezinme (uzamsal odak).
import { girdi } from './girdi.js';
const SEC = 'button:not(:disabled),input:not(:disabled),textarea,[tabindex="0"]';
export function gezintiKur({ ui, kok, geri, menuAcik }) {
  const alan = () => ui._pencereler.at(-1)?.perde || (menuAcik() ? kok : null);
  const adaylar = (a) => [...a.querySelectorAll(SEC)].filter((n) => n.offsetParent && !n.closest('[inert]'));
  function git(yon) {
    const a = alan(); if (!a) return; const l = adaylar(a); if (!l.length) return; const o = document.activeElement;
    if (!a.contains(o) || o === document.body) { (l.find((n) => n.classList.contains('ana')) || l[0]).focus(); return; }
    if (o.type === 'range' && (yon === 'sol' || yon === 'sag')) { o[yon === 'sag' ? 'stepUp' : 'stepDown'](); o.dispatchEvent(new Event('input', { bubbles: true })); return; }
    const r = o.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2; let en = null, eu = 1e9; const [dx, dy] = { sol: [-1, 0], sag: [1, 0], yukari: [0, -1], asagi: [0, 1] }[yon];
    for (const n of l) { if (n === o) continue; const q = n.getBoundingClientRect(); const x = dx ? (dx > 0 ? q.left - r.right : r.left - q.right) : Math.max(0, q.left - cx, cx - q.right), y = dy ? (dy > 0 ? q.top - r.bottom : r.top - q.bottom) : Math.max(0, q.top - cy, cy - q.bottom); const ileri = dx ? x : y, yan = dx ? y : x; if (ileri < -4) continue; const u = Math.max(0, ileri) + yan * 2.4; if (u < eu) { eu = u; en = n; } }
    if (en) { en.focus(); en.scrollIntoView({ block: 'nearest', inline: 'nearest' }); ui._cal('hover', { guc: 0.25 }); }
  }
  const YON = { ArrowLeft: 'sol', ArrowRight: 'sag', ArrowUp: 'yukari', ArrowDown: 'asagi' };
  window.addEventListener('keydown', (e) => {
    const a = alan(); if (!a) return; const h = e.target; const yazi = h?.matches?.('input:not([type=range]),textarea'); const ust = ui._pencereler.at(-1);
    if (e.key === 'Escape') { if (e.repeat) return; if (!ui.geri()) geri(); e.preventDefault(); return; }
    if (ust?.tus && !yazi && !e.repeat) ust.tus(e);
    if (YON[e.key]) { if (yazi && (YON[e.key] === 'sol' || YON[e.key] === 'sag')) return; if (h?.matches?.('textarea')) return; e.preventDefault(); git(YON[e.key]); }
  });
  girdi.menuOlay = (o, v) => {
    if (o === 'kaydir') { const a = alan(); const k = a && [...a.querySelectorAll('.kaydir')].filter((n) => n.offsetParent && n.scrollHeight > n.clientHeight).at(-1); if (k) k.scrollTop += v * 14; return; }
    if (YON['Arrow' + { sol: 'Left', sag: 'Right', yukari: 'Up', asagi: 'Down' }[o]]) return git(o);
    if (o === 'tamam') { const n = document.activeElement; if (alan()?.contains(n)) { if (n.matches('input:not([type=range])')) n.form?.requestSubmit?.(); else n.click(); } else git('asagi'); } else if (o === 'geri' || o === 'duraklat') { if (!ui.geri()) geri(); }
  };
  // Düğmelere ortak ses
  document.addEventListener('click', (e) => { const b = e.target.closest?.('#arayuz button'); if (b && !b.disabled && !b.dataset.sessiz) ui._cal('click', { guc: 0.35 }); }, true);
  return { git };
}
