# Replikleri seslendirir (işlemcide, çevrimdışı):  python araclar/seslendir.py <model klasörü> <oyun> [--ornek N]
# Girdi: notlar/ses/<oyun>.json   Ara: önbellek klasörü (değişmeyen satır yeniden üretilmez)   Çıktı: varlik/soz_<oyun>.bin
import sys, os, json, hashlib, struct, io, unicodedata, re, time
import numpy as np, soundfile as sf
from concurrent.futures import ProcessPoolExecutor
KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); ONB = os.environ.get('SF_SES_ONBELLEK') or os.path.join(os.path.dirname(sys.argv[1] if len(sys.argv) > 1 else '.'), 'onbellek'); OR = 24000

def duz(x):
    x = unicodedata.normalize('NFC', str(x)).replace('I', 'ı').replace('İ', 'i').lower(); x = unicodedata.normalize('NFC', x)
    return re.sub(r'[\W_]+', ' ', x).strip()
def b36(n):
    s = ''
    while True:
        n, r = divmod(n, 36); s = '0123456789abcdefghijklmnopqrstuvwxyz'[r] + s
        if not n: return s
def anahtar(kim, metin):  # src/ses/seslendirme.js -> sozAnahtar ile aynı
    a, b, M = 0x811c9dc5, 0x1b873593, 0xffffffff
    for c in duz(kim) + '|' + duz(metin):
        k = ord(c); a = ((a ^ k) * 0x01000193) & M; b = ((b ^ k) * 0x5bd1e995) & M; b ^= b >> 13
    return b36(a) + b36(b)

def suz(w, alt=None, ust=None, d=4):
    f = np.fft.rfftfreq(len(w), 1 / OR); H = np.ones(len(f))
    if alt: H /= np.sqrt(1 + (alt / np.maximum(f, 1)) ** (2 * d))
    if ust: H /= np.sqrt(1 + (f / ust) ** (2 * d))
    return np.fft.irfft(np.fft.rfft(w) * H, len(w))
def yanki(w, sn, oran, on=0.018):
    r = np.random.default_rng(7); n = int(OR * sn); ir = r.standard_normal(n) * np.exp(-6.2 * np.arange(n) / n); ir = suz(ir, 180, 3800); ir /= np.sqrt((ir ** 2).sum())
    x = np.concatenate([w, np.zeros(n)]); L = 1 << int(np.ceil(np.log2(len(x) + n))); y = np.fft.irfft(np.fft.rfft(x, L) * np.fft.rfft(ir, L), L)[:len(x)]; y = np.roll(y, int(on * OR)); y[:int(on * OR)] = 0
    return x + oran * y
def filtrele(w, f):
    r = np.random.default_rng(len(w)); t = np.arange(len(w)) / OR
    if f == 'telsiz':
        w = np.tanh(suz(w, 420, 2900) * 5) * .5; h = suz(r.standard_normal(len(w)), 900, 3600); w = w + h * .018
        c = suz(r.standard_normal(int(.07 * OR)), 700, 3000) * .13 * np.linspace(1, .2, int(.07 * OR)); return np.concatenate([c, w, c[::-1]])
    if f == 'telefon': return np.tanh(suz(w, 330, 3300) * 3) * .55
    if f == 'kaset':  # hafif dalgalanma + bant hışırtısı
        k = np.arange(len(w)) + 26 * np.sin(2 * np.pi * .9 * t) + 5 * np.sin(2 * np.pi * 6.3 * t); w = np.interp(np.clip(k, 0, len(w) - 1), np.arange(len(w)), w)
        w = np.tanh(suz(w, 160, 5200, 2) * 2) * .6; b = np.zeros(int(.25 * OR)); w = np.concatenate([b, w, b]); return w + suz(r.standard_normal(len(w)), 1500, 7000, 2) * .007
    if f == 'yanki': return yanki(w, 1.5, .5)
    if f == 'yz': g = np.zeros(len(w)); d = int(.011 * OR); g[d:] = w[:-d]; return yanki(suz(w, 140, 9500, 2) + .32 * g, .35, .16)
    return w
def kirp(w, esik=.006):
    k = np.convolve(np.abs(w), np.ones(240) / 240, 'same'); i = np.where(k > esik)[0]
    if not len(i): return w
    w = w[max(0, i[0] - 600):i[-1] + 2600].copy(); n = min(240, len(w) // 4); w[:n] *= np.linspace(0, 1, n); w[-n * 4:] *= np.linspace(1, 0, n * 4) if len(w) > n * 8 else 1; return w
def duzey(w):  # konuşma düzeyini eşitle, tepeyi sınırla
    c = w[: len(w) // 480 * 480].reshape(-1, 480); e = np.sqrt((c ** 2).mean(1)); e = e[e > e.max() * .15]; w = w * (.105 / max(1e-4, np.sqrt((e ** 2).mean()))); return np.tanh(w / .92) * .92

_M = None
def kur(klasor, ip):
    global _M
    os.environ['SESLEN_TTS_MODEL'] = klasor; os.environ['SESLEN_TTS_INDIRME'] = '0'
    from seslen_tts import Seslen
    _M = Seslen(klasor, is_parcacigi=ip, denetim=True)
def _oku(x, metin, hiz, yog, perde):
    P = list(_M.seslendir(metin, ses=x['ses'], ton=x['duygu'], yogunluk=yog, hiz=hiz, perde=perde, uslup='duz', paragraf_ezgisi=False)); d = []; hata = ''
    for i, p in enumerate(P):
        d.append(p.ses.astype(np.float32)); q = p.bilgi.get('denetim')
        if q: hata += json.dumps(q, ensure_ascii=False, default=str)[:300]
        if i < len(P) - 1: d.append(np.zeros(int(OR * min(.42, p.sessizlik_ms / 1000)), np.float32))
    return (np.concatenate(d) if d else np.zeros(0, np.float32)), hata
ceza = lambda h: sum(float(c) for c in re.findall(r'"ceza": ([\d.]+)', h))
def uret(x):
    ham = json.dumps([x.get('oku') or x['metin'], x['ses'], x['duygu'], x.get('yogunluk'), x.get('hiz'), x.get('perde'), 2], ensure_ascii=False); y = os.path.join(ONB, hashlib.sha1(ham.encode()).hexdigest() + '.npz')
    metin = (x.get('oku') or x['metin']).replace('…', '...').replace('“', '').replace('”', '').replace('"', ''); h0, y0, p0 = x.get('hiz', 1), x.get('yogunluk') or .6, x.get('perde', 1); tekrar = 0
    if os.path.exists(y): z = np.load(y, allow_pickle=False); w, hata = z['w'], str(z['hata']); tekrar = int(z['tekrar']) if 'tekrar' in z else 0
    else: w, hata = _oku(x, metin, h0, x.get('yogunluk'), p0); np.savez(y, w=w, hata=np.array(hata))
    if not tekrar and ceza(hata) >= 1.5:  # bulanık okuma: birkaç ayrı deneme, en anlaşılırı kalsın
        for dh, dy, dp in ((.92, 1, 1), (.86, .7, 1), (1.05, .8, 1), (.95, .45, 1.01), (.9, .3, .99)):
            w2, h2 = _oku(x, metin, h0 * dh, y0 * dy, p0 * dp)
            if ceza(h2) < ceza(hata) - .3: w, hata = w2, h2
            if ceza(hata) < .8: break
        np.savez(y, w=w, hata=np.array(hata), tekrar=np.array(1))
    if not len(w): return None
    w = duzey(filtrele(kirp(np.asarray(w, np.float64)), x.get('filtre', 'yok'))); b = io.BytesIO(); sf.write(b, w.astype(np.float32), OR, format='OGG', subtype='OPUS', compression_level=.9)
    return b.getvalue(), round(len(w) / OR, 2), hata

def main():
    klasor, oyun = sys.argv[1:3]; l = json.load(open(os.path.join(KOK, 'notlar', 'ses', oyun + '.json'), encoding='utf8')); n = int(sys.argv[sys.argv.index('--ornek') + 1]) if '--ornek' in sys.argv else 0
    if n: l = l[:: max(1, len(l) // n)][:n]
    os.makedirs(ONB, exist_ok=True); t = time.time(); isci = int(os.environ.get('SF_ISCI', 3))
    with ProcessPoolExecutor(isci, initializer=kur, initargs=(klasor, 2)) as h: S = list(h.map(uret, l, chunksize=1))
    dizin, veri, sn, rapor = {}, b'', 0, []; adsiz = {}
    for x, s in zip(l, S):
        if not s: rapor.append({**x, 'sorun': 'boş'}); continue
        k = [len(veri), len(s[0]), s[1]]; veri += s[0]; sn += s[1]; dizin[anahtar(x['kim'], x['metin'])] = k; adsiz.setdefault(anahtar('', x['metin']), k); rapor.append({'kim': x['kim'], 'metin': x['metin'], 'sn': s[1], 'harfsn': round(len(x['metin']) / s[1], 1), 'denetim': s[2]})
    j = json.dumps({**adsiz, **dizin}, separators=(',', ':')).encode()
    cik = os.path.join(KOK, 'varlik', f'soz_{oyun}.bin') if not n else os.path.join(ONB, f'ornek_{oyun}.bin')
    open(cik, 'wb').write(struct.pack('<I', len(j)) + j + veri); json.dump(rapor, open(os.path.join(ONB, f'rapor_{oyun}.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=1)
    print(oyun, len(dizin), 'replik', round(sn / 60, 1), 'dk', round(len(veri) / 1e6, 2), 'MB', round(time.time() - t), 'sn', '-> ' + cik)
if __name__ == '__main__': main()
