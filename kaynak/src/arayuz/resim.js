// Beş hikâyenin pencere resimleri: kemerli fener penceresinden görünen küçük sahneler (260x360).
const kemer = 'M14 352V128C14 62 64 14 130 14s116 48 116 114v224z';
const yildizlar = (n, t, ust = 150) => { let s = '', x = t; for (let i = 0; i < n; i++) { x = (x * 9301 + 49297) % 233280; const a = x / 233280; x = (x * 9301 + 49297) % 233280; const b = x / 233280; s += `<circle cx="${(a * 240 + 10).toFixed(1)}" cy="${(b * ust + 16).toFixed(1)}" r="${(0.5 + ((i * 7) % 5) * 0.22).toFixed(2)}" opacity="${(0.35 + ((i * 3) % 6) * 0.1).toFixed(2)}"/>`; } return `<g fill="#fdf3d6">${s}</g>`; };
const gr = (id, d, a) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${d.map(([o, c, y = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${y}"/>`).join('')}</linearGradient>`;
const pr = (id, c) => `<radialGradient id="${id}"><stop offset="0" stop-color="${c}" stop-opacity=".95"/><stop offset=".35" stop-color="${c}" stop-opacity=".4"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`;

const SAHNE = {
  fener: (k) => [gr(k + 'g', [[0, '#081a33'], [0.55, '#1d4a68'], [1, '#5b8894']]) + pr(k + 'p', '#ffd27a') + gr(k + 'd', [[0, '#17405a'], [1, '#04101c']]),
    `<rect width="260" height="360" fill="url(#${k}g)"/>${yildizlar(46, 77)}
    <path d="M150 104 -30 40v60zM150 104 290 30v90z" fill="#ffdf9a" opacity=".17"/><circle cx="150" cy="104" r="70" fill="url(#${k}p)"/>
    <path d="M0 214c34-22 56-8 84-26 30-18 62-8 92-22 34-14 60 4 84-6v90H0z" fill="#0d2638"/>
    <path d="M139 118h22l8 108h-38z" fill="#e8dcc0"/><path d="M137.500 139h25l1.700 22h-28.400zM134.500 183h31l1.700 22h-34.400z" fill="#b8432f"/><path d="M150 118h11l8 108h-19z" fill="#05131f" opacity=".32"/>
    <path d="M134 113h32v6h-32zM140 96h20v17h-20z" fill="#122a3b"/><path d="M143 98h14v14h-14z" fill="#fff0c0"/><path d="M137 96l13-12 13 12z" fill="#0b1c29"/>
    <path d="M112 232c12-12 28-9 40-14 16 2 30 4 44 18z" fill="#0a1a26"/>
    <path d="M0 236c24-8 44 6 70 0s46 6 72 0 46 6 70-1 36 2 48 0v125H0z" fill="url(#${k}d)"/><path d="M118 246c22 5 48 5 70 0M108 262c30 6 60 6 92 0M124 280c18 4 44 4 62 0" stroke="#ffd98f" stroke-width="2.500" opacity=".5" fill="none" stroke-linecap="round"/>
    <path d="M0 304 96 292l14 6v62H0z" fill="#07131d"/><path d="M8 306v44M30 303v50M54 300v56M78 297v60M100 296v60" stroke="#1d3648" stroke-width="4"/>
    <g fill="#04090f"><path d="M44 262c5 0 8 4 8 8l6 31H33l5-31c0-4 2-8 6-8z"/><circle cx="45" cy="257" r="6.500"/><path d="M72 258c6 0 9 4 9 9l5 32H59l6-32c0-5 2-9 7-9z"/><circle cx="72" cy="251" r="7"/></g>
    <circle cx="32" cy="284" r="16" fill="url(#${k}p)"/><circle cx="32" cy="284" r="3" fill="#fff3cf"/>`],
  miras: (k) => [gr(k + 'g', [[0, '#2b2346'], [0.5, '#a24f3d'], [0.78, '#f0a251'], [1, '#ffd589']]) + pr(k + 'p', '#ffe6a4') + gr(k + 'd', [[0, '#6d4026'], [1, '#1d0f0b']]),
    `<rect width="260" height="360" fill="url(#${k}g)"/>${yildizlar(16, 31, 70)}<circle cx="78" cy="196" r="82" fill="url(#${k}p)"/><circle cx="78" cy="198" r="21" fill="#fff0c2"/>
    <path d="M0 240c40-30 60-20 86-44 26 4 48 26 74 26 34-6 60 12 100 6v132H0z" fill="#5a3327"/>
    <g stroke="#1c1018" stroke-width="5" fill="none" stroke-linecap="round"><path d="M196 330V92M212 330V92M196 118l16 18M212 118l-16 18M196 154l16 18M212 154l-16 18M196 190l16 18M212 190l-16 18M196 226l16 18M212 226l-16 18"/><path d="M232 92H96M204 66 104 92M204 66l28 26M204 66v26"/></g><path d="M186 92h36v20h-36z" fill="#d99a2b"/><path d="M120 92v68" stroke="#1c1018" stroke-width="2.500"/><path d="M106 160h28l5 12h-38z" fill="#1c1018"/>
    <g transform="rotate(-9 120 188)"><path d="M88 188l5-13h22l14 13 18 3v13H84v-14z" fill="#2f7d80"/><path d="M96 179h16l9 9H93z" fill="#cfe9df" opacity=".7"/><circle cx="98" cy="205" r="6.500" fill="#170c10"/><circle cx="135" cy="205" r="6.500" fill="#170c10"/></g>
    <path d="M0 360V280l24-14 20 8 22-26 30 14 26-22 34 20 20-10 26 24 24-12 34 26v72z" fill="url(#${k}d)"/>
    <g fill="#8a5736"><path d="M20 290h34v24H20zM150 282l26-8 8 24-26 8zM86 276h26v34H86z"/></g><g fill="#c88a4a"><path d="M26 296h22v4H26zM92 283h14v6H92z"/><circle cx="212" cy="312" r="14" fill="none" stroke="#c88a4a" stroke-width="5"/><circle cx="68" cy="330" r="10" fill="none" stroke="#a36a3b" stroke-width="4"/></g>
    <path d="M116 316h40v32h-40z" fill="#23343c"/><path d="M120 320h32v24h-32z" fill="#38525c"/><circle cx="136" cy="332" r="6" fill="#ffd27a"/><circle cx="136" cy="332" r="24" fill="url(#${k}p)" opacity=".8"/>`],
  zindan: (k) => [gr(k + 'g', [[0, '#0b0a1c'], [0.6, '#2a2147'], [1, '#120b1f']]) + pr(k + 'p', '#ff9b3d') + pr(k + 'm', '#8d6bff'),
    `<rect width="260" height="360" fill="url(#${k}g)"/><circle cx="130" cy="150" r="130" fill="url(#${k}m)" opacity=".55"/>
    <path d="M58 360V150c0-42 30-72 72-72s72 30 72 72v210" fill="#0a0716"/><path d="M58 360V150c0-42 30-72 72-72s72 30 72 72v210" fill="none" stroke="#4a3c70" stroke-width="12"/><path d="M52 176h14M52 212h14M52 248h14M194 176h14M194 212h14M194 248h14M78 98l9 10M182 98l-9 10M130 72v13" stroke="#19112e" stroke-width="4"/>
    <path d="M94 360l14-110h44l14 110z" fill="#1c1433"/><path d="M100 330h60M103 305h54M106 280h48M108 260h44" stroke="#382a5c" stroke-width="5"/>
    <g fill="#d9d2ea"><path d="M112 178c0-13 7-21 18-21s18 8 18 21c0 7-3 12-7 14v9h-22v-9c-4-2-7-7-7-14z"/></g><g fill="#160d28"><ellipse cx="123" cy="180" rx="4.500" ry="5.500"/><ellipse cx="137" cy="180" rx="4.500" ry="5.500"/><path d="M128 191l2-5 2 5zM124 196h2v6h-2zM129 196h2v6h-2zM134 196h2v6h-2z"/></g>
    <circle cx="123" cy="181" r="1.800" fill="#ff7a3d"/><circle cx="137" cy="181" r="1.800" fill="#ff7a3d"/><path d="M110 162l-4-22 12 10 12-16 12 16 12-10-4 22z" fill="#d9a53a"/><circle cx="130" cy="152" r="3" fill="#a8301f"/>
    <circle cx="30" cy="196" r="52" fill="url(#${k}p)"/><circle cx="230" cy="196" r="52" fill="url(#${k}p)"/><g fill="#2b1a12"><path d="M26 206h8l-2 32h-4zM226 206h8l-2 32h-4z"/></g><g fill="#ffd27a"><path d="M30 178c5 9 9 14 6 23-2 6-10 6-12 0-3-9 1-14 6-23zM230 178c5 9 9 14 6 23-2 6-10 6-12 0-3-9 1-14 6-23z"/></g>
    <g fill="#05030b"><path d="M66 300c8 0 13 6 13 14l6 46H48l5-46c0-8 5-14 13-14z"/><circle cx="66" cy="291" r="10"/><path d="M82 306l22-28 4 3-20 31zM196 298c8 0 13 6 13 14l6 48h-37l5-48c0-8 5-14 13-14z"/><path d="M184 294l12-26 13 26z"/></g><path d="M176 360V276" stroke="#05030b" stroke-width="4"/><circle cx="176" cy="272" r="7" fill="#8fe0ff"/><circle cx="176" cy="272" r="22" fill="#8fe0ff" opacity=".22"/>`],
  istasyon: (k) => [gr(k + 'g', [[0, '#1a0b18'], [0.45, '#6b2420'], [0.8, '#d2693a'], [1, '#f0a264']]) + pr(k + 'p', '#8ff2ff') + gr(k + 'd', [[0, '#a3452a'], [1, '#2b0f12']]),
    `<rect width="260" height="360" fill="url(#${k}g)"/>${yildizlar(38, 5, 120)}<circle cx="196" cy="80" r="20" fill="#ffe2bd"/><circle cx="188" cy="75" r="18" fill="#7a2c25" opacity=".45"/><circle cx="66" cy="60" r="3" fill="#9fd0ff"/>
    <path d="M0 238l38-44 26 20 40-52 30 40 24-18 34 34 30-22 38 30v80H0z" fill="#7c3024"/><path d="M0 258c60-24 110 10 160-6s70-4 100 4v104H0z" fill="url(#${k}d)"/>
    <g><path d="M62 262c0-32 22-54 54-54s54 22 54 54z" fill="#c9d2d6"/><path d="M116 208c32 0 54 22 54 54h-34c0-26-7-44-20-54z" fill="#6f7f8c"/><path d="M92 262v-22h22v22z" fill="#10222e"/><path d="M96 244h14v18H96z" fill="#8ff2ff"/><path d="M62 262h122v10H62z" fill="#35424d"/><path d="M168 262v-30h30v30z" fill="#aab6bd"/><path d="M174 238h8v6h-8zM186 238h8v6h-8zM174 250h8v6h-8z" fill="#ffcf73"/></g>
    <path d="M52 262V150M52 150l-14 12M52 150l14 12M46 180h12M44 208h16" stroke="#26323b" stroke-width="4" fill="none"/><circle cx="52" cy="146" r="4" fill="#ff5b3d"/><circle cx="52" cy="146" r="14" fill="#ff5b3d" opacity=".25"/><circle cx="103" cy="254" r="46" fill="url(#${k}p)" opacity=".55"/>
    <g fill="#12080d"><path d="M178 306c9 0 15 6 15 15l3 39h-36l3-39c0-9 6-15 15-15z"/><circle cx="178" cy="296" r="13"/><path d="M190 318l34-10 2 7-32 14z"/></g><path d="M170 292c0-6 16-6 17 0 1 7-17 7-17 0z" fill="#ffc15e"/><circle cx="226" cy="310" r="3" fill="#8ff2ff"/><path d="M228 310l32-9" stroke="#8ff2ff" stroke-width="2.500"/>
    <g fill="#1c0d12"><path d="M36 318h40l6 16H30z"/><circle cx="56" cy="308" r="13"/><path d="M30 334l-12 26M44 334l-4 26M68 334l4 26M82 334l12 26" stroke="#1c0d12" stroke-width="5"/></g><circle cx="59" cy="308" r="4.500" fill="#ff5b3d"/><circle cx="59" cy="308" r="13" fill="#ff5b3d" opacity=".25"/>`],
  bogaz: (k) => [gr(k + 'g', [[0, '#0a0d2b'], [0.55, '#3b1f66'], [0.85, '#c2417f'], [1, '#ff8d6b']]) + pr(k + 'p', '#ffe9b0') + gr(k + 'd', [[0, '#1a1836'], [1, '#07060f']]),
    `<rect width="260" height="360" fill="url(#${k}g)"/>${yildizlar(30, 91, 110)}
    <path d="M0 226h20v-14h12v14h22c2-22 12-30 24-32v-8h3v8c12 2 22 10 24 32h16V170l3-8 3 8v56h12V180l3-8 3 8v46h24v-12h14v12h30v-18h16v18h31v40H0z" fill="#150f33"/>
    <g fill="#ffcf73" opacity=".85"><path d="M12 236h4v4h-4zM34 232h4v4h-4zM74 214h4v5h-4zM84 214h4v5h-4zM168 234h4v4h-4zM196 232h4v4h-4zM226 226h4v5h-4zM240 236h4v4h-4z"/></g>
    <path d="M0 246h260v40H0z" fill="#241a4d"/><path d="M8 256h34M70 262h50M150 254h40M206 266h40M30 274h40M120 276h60" stroke="#ff7db0" stroke-width="2" opacity=".55"/>
    <g stroke="#0c0a20" fill="none"><path d="M54 292V122M66 292V122M196 292V136M206 292V136" stroke-width="6"/><path d="M54 146h12M54 184h12M196 160h10M196 194h10" stroke-width="5"/><path d="M-20 170C10 160 40 138 60 122 96 216 168 220 201 136c14 14 34 26 70 36" stroke-width="3.500"/><path d="M-10 236 270 228" stroke-width="9"/></g><g stroke="#ff9cc4" stroke-width="1.200" opacity=".6"><path d="M80 158v72M98 182v48M116 196v33M134 201v28M152 199v29M170 184v44M186 161v66M36 142v92M18 156v78M224 156v72M242 164v64"/></g>
    <path d="M94 360l24-74h26l66 74z" fill="url(#${k}d)"/><path d="M128 292l1 10M131 312l2 14M136 336l3 20" stroke="#ffe9b0" stroke-width="3" opacity=".8"/>
    <path d="M0 360v-54l118-20-24 74zM144 286l116 24v50h-50z" fill="#0b0918"/>
    <g><path d="M98 330l9-18h34l10 18 6 5v16H92v-16z" fill="#f2b81c"/><path d="M107 328l6-12h24l7 12z" fill="#1c1636"/><path d="M95 338h12v6H95zM142 338h12v6h-12z" fill="#ff3b4e"/><path d="M96 350h12v7H96zM140 350h12v7h-12z" fill="#0a0814"/></g><circle cx="101" cy="341" r="18" fill="#ff3b4e" opacity=".22"/><circle cx="148" cy="341" r="18" fill="#ff3b4e" opacity=".22"/>
    <g><path d="M168 320l6-11h20l6 11 4 3v10h-39v-10z" fill="#d13a7d"/><path d="M174 319l3-7h13l4 7z" fill="#1c1636"/><path d="M167 324h7v4h-7zM194 324h7v4h-7z" fill="#ffd0dc"/></g>
    <g stroke="#cfe0ff" stroke-width="1" opacity=".28"><path d="M20 40l-8 26M60 90l-8 26M110 50l-8 26M160 110l-8 26M220 60l-8 26M240 150l-8 26M40 190l-8 26M190 200l-8 26M90 250l-8 26M230 260l-8 26"/></g>`],
};
let sayac = 0;
export const OYUN_BILGI = {
  fener: { ad: 'Son Fener', tur: 'Hikâyeli macera', renk: '#ffc866' }, miras: { ad: 'Kayıp Miras', tur: 'Kazı ve atölye', renk: '#f0a251' }, zindan: { ad: 'Kara Zindan', tur: 'Aksiyon RYO', renk: '#a78bff' },
  istasyon: { ad: 'Kızıl İstasyon', tur: 'Nişancı', renk: '#ff7a55' }, bogaz: { ad: 'Boğaz Gecesi', tur: 'Yarış ve kovalamaca', renk: '#ff6fa8' },
};
export function pencereResmi(id, { yanik = false, cerceve = true } = {}) {
  const k = 'p' + ++sayac + id; const [tanim, ic] = (SAHNE[id] || SAHNE.fener)(k);
  return `<svg class="pencere-resim${yanik ? ' yanik' : ''}" viewBox="0 0 260 366" aria-hidden="true" preserveAspectRatio="xMidYMid slice"><defs><clipPath id="${k}k"><path d="${kemer}"/></clipPath>${tanim}
  <linearGradient id="${k}b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f1cd84"/><stop offset=".45" stop-color="#a8782f"/><stop offset="1" stop-color="#5b3c14"/></linearGradient></defs>
  <g clip-path="url(#${k}k)">${ic}</g>${cerceve ? `<path d="${kemer}" fill="none" stroke="#1a1006" stroke-width="13"/><path d="${kemer}" fill="none" stroke="url(#${k}b)" stroke-width="8.500"/><path d="M19 352V128C19 65 67 19 130 19s111 46 111 109v224" fill="none" stroke="#ffe9b8" stroke-width="1" opacity=".5"/>
  <path d="M4 350h252l-7 14H11z" fill="url(#${k}b)" stroke="#1a1006" stroke-width="2"/><g fill="#ffe2a6" stroke="#4a3010" stroke-width="1"><circle cx="14" cy="128" r="3.600"/><circle cx="246" cy="128" r="3.600"/><circle cx="130" cy="14" r="4.200"/><circle cx="14" cy="250" r="3.600"/><circle cx="246" cy="250" r="3.600"/></g>` : ''}</svg>`;
}
