// Oyuncunun kendi bilgisayarında saklanan ilerlemesi: ad, avatar, deneyim, rozetler, günün turu.
const ANAHTAR = 'neredeyiz-1';
export const AVATARLAR = ['🦊', '🐻', '🐸', '🦉', '🐙', '🐢', '🐝', '🐧', '🦁', '🐨', '🦖', '🐳', '🦄', '🐯', '🦩', '🐲', '🚗', '⛵', '🎈', '🚲', '🛸', '🚀', '🧿', '👑']; // ilk 12 açık, gerisi seviyeyle
export const avSeviye = (i) => (i < 12 ? 1 : 2 + Math.floor((i - 12) * 1.25));
export const RENKLER = ['#ff6a3d', '#2f8fe8', '#2fa36b', '#d6459b', '#8b5cf0', '#d99a00', '#12a5a8', '#7a5a44'];
const UNVAN = [[1, 'Yolcu'], [3, 'Gezgin'], [6, 'Kâşif'], [10, 'Kaptan'], [15, 'Haritacı'], [22, 'Dünya Kurdu']];
export const unvan = (s) => UNVAN.filter((u) => s >= u[0]).at(-1)[1];
export const seviyeIcin = (s) => 60 * (s - 1) * s; // o seviyeye gereken toplam deneyim: 0, 120, 360, 720...
export const seviye = (d) => { let s = 1; while (d >= seviyeIcin(s + 1)) s++; return s; };
export const ROZETLER = [
  { id: 'ilk', ik: '🎒', ad: 'Yola çıkış', ac: 'İlk oyununu bitir.' }, { id: 'parti', ik: '🎉', ad: 'Parti zamanı', ac: 'Arkadaşınla bir oyun bitir.' }, { id: 'kalabalik', ik: '🚌', ad: 'Otobüs doldu', ac: 'En az dört kişiyle bir oyun bitir.' },
  { id: 'tam', ik: '🎯', ad: 'Tam isabet', ac: 'Bir turda 5000 puan al.' }, { id: 'yakin', ik: '📍', ad: 'Burnunun dibi', ac: 'Yeri 1 km’den yakın bil.' }, { id: 'simsek', ik: '⚡', ad: 'Şimşek', ac: '15 saniyeden kısa sürede 4000 puanlık tahmin yap.' },
  { id: 'zafer', ik: '🏆', ad: 'İlk zafer', ac: 'Bir arkadaşını yen.' }, { id: 'zafer10', ik: '🥇', ad: 'Alışkanlık', ac: '10 kez kazan.' }, { id: 'kilpayi', ik: '😅', ad: 'Kıl payı', ac: 'Düelloyu 1000’den az canla kazan.' }, { id: 'ezici', ik: '🛡️', ad: 'Çizik bile yok', ac: 'Düelloyu hiç can kaybetmeden kazan.' },
  { id: 'takimca', ik: '⚔️', ad: 'Omuz omuza', ac: 'Takım düellosu kazan.' }, { id: 'sonkalan', ik: '🏝️', ad: 'Adada tek başına', ac: '“Son kalan”da sona kal.' },
  { id: 'seri5', ik: '🔥', ad: 'Isındım', ac: '“Hangi ülke?” modunda 5 ülke bil.' }, { id: 'seri12', ik: '🌋', ad: 'Atlas yuttum', ac: '“Hangi ülke?” modunda 12 ülke bil.' }, { id: 'ekip', ik: '🤝', ad: 'İki kafa bir pusula', ac: '“Birlikte bul”da puanın %80’ini toplayın.' },
  { id: 'memleket', ik: '🧿', ad: 'Memleketim', ac: 'Türkiye’deki bir yeri 25 km’den yakın bil.' }, { id: 'uzak', ik: '🙃', ad: 'Dünyanın öbür ucu', ac: '15.000 km’den fazla ıskala.' }, { id: 'gun3', ik: '📅', ad: 'Üç gün üst üste', ac: 'Günün turunu 3 gün arka arkaya oyna.' }, { id: 'gun7', ik: '🎫', ad: 'Haftalık bilet', ac: 'Günün turunu 7 gün arka arkaya oyna.' },
  { id: 'ulke10', ik: '🧭', ad: 'Pasaport doluyor', ac: '10 farklı ülkeyi 500 km’den yakın bil.' }, { id: 'ulke30', ik: '🛂', ad: 'Pasaport bitti', ac: '30 farklı ülkeyi 500 km’den yakın bil.' },
];
const BOS = () => ({ ad: '', av: Math.floor(Math.random() * 12), renk: Math.floor(Math.random() * 8), xp: 0, rozet: {}, oyun: 0, zafer: 0, tur: 0, enUzunSeri: 0, ulkeler: {}, gun: { son: '', seri: 0, puan: {}, yari: null }, ses: 0.7, gorulen: [] });
export class Profil {
  constructor() {
    this.d = BOS(); try { const s = JSON.parse(localStorage.getItem(ANAHTAR)); if (s && typeof s === 'object') { const b = this.d; for (const k in b) if (s[k] !== null && typeof s[k] === typeof b[k] && Array.isArray(s[k]) === Array.isArray(b[k])) b[k] = s[k]; } } catch { /* ilk açılış ya da gizli pencere */ }
    const d = this.d, b = BOS(); if (!d.gun.puan || typeof d.gun.puan !== 'object') d.gun = b.gun; for (const k of ['xp', 'oyun', 'zafer', 'tur', 'enUzunSeri', 'ses']) if (!Number.isFinite(d[k]) || d[k] < 0) d[k] = b[k]; if (!AVATARLAR[d.av] || avSeviye(d.av) > this.seviye) d.av = b.av; if (!RENKLER[d.renk]) d.renk = b.renk;
  }
  yaz() { try { localStorage.setItem(ANAHTAR, JSON.stringify(this.d)); } catch { /* saklanamıyor: oyun yine oynanır */ } }
  get seviye() { return seviye(this.d.xp); }
  _rozet(id) { if (this.d.rozet[id]) return null; this.d.rozet[id] = Date.now(); return ROZETLER.find((r) => r.id === id); }
  gor(no) { const g = this.d.gorulen; if (g.includes(no)) return; g.push(no); if (g.length > 260) g.splice(0, g.length - 260); this.yaz(); }
  // Tur sonucu -> yeni rozetler
  tur({ km, puan, sn, ulke, mod }) {
    const y = [], d = this.d; d.tur++; const r = (id) => { const x = this._rozet(id); if (x) y.push(x); }; if (km === null || km === undefined) { this.yaz(); return y; }
    if (mod !== 'ulke') { if (puan >= 5000) r('tam'); if (puan >= 4000 && sn && sn < 15) r('simsek'); if (km < 1) r('yakin'); } if (km > 15000) r('uzak'); if (ulke === 'TUR' && km < 25) r('memleket');
    if (km < 500 && ulke) { d.ulkeler[ulke] = 1; const n = Object.keys(d.ulkeler).length; if (n >= 10) r('ulke10'); if (n >= 30) r('ulke30'); } this.yaz(); return y;
  }
  // Oyun sonu -> { xp, rozetler, eski, yeni }
  oyun({ mod, kisi, kazandi, puan, dogru, can, tamCan = 6000, takimOran, gunluk, turlar }) {
    const d = this.d, y = []; const r = (id) => { const x = this._rozet(id); if (x) y.push(x); }; const eski = this.seviye; d.oyun++; let xp = mod === 'ulke' ? dogru * 12 : Math.round(puan / 220); xp += turlar * 3; const yendi = kisi > 1 && kazandi && mod !== 'birlikte'; if (kisi > 1) xp = Math.round(xp * 1.25) + 10; if (yendi) { xp += 40; d.zafer++; }
    r('ilk'); if (kisi > 1) r('parti'); if (kisi >= 4) r('kalabalik'); if (yendi) { r('zafer'); if (d.zafer >= 10) r('zafer10'); if (mod === 'duello') { if (can < 1000) r('kilpayi'); if (can >= tamCan) r('ezici'); } if (mod === 'takim') r('takimca'); if (mod === 'sonkalan') r('sonkalan'); }
    if (mod === 'ulke') { if (dogru >= 5) r('seri5'); if (dogru >= 12) r('seri12'); d.enUzunSeri = Math.max(d.enUzunSeri, dogru); } if (mod === 'birlikte' && kisi > 1 && takimOran >= 0.8) r('ekip');
    if (gunluk) { const g = d.gun; g.yari = null; if (g.puan[gunluk] === undefined) { const dun = new Date(Date.parse(gunluk + 'T12:00:00Z') - 864e5).toISOString().slice(0, 10); g.seri = g.son === dun ? g.seri + 1 : 1; g.son = gunluk; g.puan[gunluk] = puan; const k = Object.keys(g.puan).sort(); while (k.length > 40) delete g.puan[k.shift()]; xp += 30 + Math.min(70, g.seri * 10); if (g.seri >= 3) r('gun3'); if (g.seri >= 7) r('gun7'); } }
    xp += y.length * 15; d.xp += xp; this.yaz(); return { xp, rozetler: y, eski, yeni: this.seviye };
  }
}
export const bugun = (t = new Date()) => `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;
