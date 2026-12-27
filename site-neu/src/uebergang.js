// Übergänge zwischen den Seiten: Jede Seite hat ihr eigenes Gerät. Die Figur turnt durch, die Fläche deckt zu und gibt die neue Seite frei.
import { P, folge, lauf, klemm, weich } from './pose.js';
import { figur, BUNT, alsSvg } from './strich.js';
const T = '#0b2140', B = '#1450c8', R = '#ff4a1c', H = '#edc793', Hi = '#cfe1f6', K = '#f6f8fa', kub = (t) => { t = klemm(t, 0, 1); return t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2; }, f = (v) => v.toFixed(1);
const gelb = { ...BUNT, haut: '#a86f49', fern: '#8f5a38', hemd: '#f6b73c', haar: '#1f1a1c' }, weiss = { ...BUNT, hemd: '#fff', hose: B };
const mann = (p, x, y, m, k = BUNT, o) => alsSvg(figur(p, x, y, m, k, o));
// a = Zudecken 0..1, b = Freigeben 0..1, t = ganze Zeit 0..1
const ART = {
  start(a, b, t, W, H0) { // Die Hallentür geht zu und wieder auf
    const w = W / 2 * (kub(a) - kub(b)), tuer = (x, s) => `<g transform="translate(${f(x)} 0) scale(${s * w / (W / 2)} 1)"><rect width="${f(W / 2 + 1)}" height="${H0}" fill="${R}"/><rect x="${f(W * .1)}" y="${f(H0 * .14)}" width="${f(W * .3)}" height="${f(H0 * .34)}" rx="22" fill="${Hi}"/><path d="M${f(W * .25)} ${f(H0 * .14)}v${f(H0 * .34)}" stroke="${R}" stroke-width="12"/><rect x="${f(W / 2 - 46)}" y="${f(H0 * .5)}" width="14" height="${f(H0 * .2)}" rx="7" fill="${T}"/></g>`;
    return tuer(0, 1) + tuer(W, -1);
  },
  angebot(a, b, t, W, H0) { // Eine Matte wird ausgerollt, die Figur rollt mit
    const v = -80 + (W + 160) * kub(a), h = -80 + (W + 160) * kub(b), m = Math.min(H0 * .2, W * .22), q = t * 2.2 % 1, x = klemm(t < .5 ? v : h, m * .4, W - m * .4); let s = `<rect x="${f(h)}" y="-10" width="${f(Math.max(0, v - h))}" height="${H0 + 20}" rx="26" fill="${B}"/>`;
    for (let i = 1; i < 6; i++) { const y = H0 * i / 6; s += `<path d="M${f(h + 26)} ${f(y)}H${f(Math.max(h + 26, v - 26))}" stroke="#0f3f9f" stroke-width="3"/>`; } const rot = -2 * Math.PI * t * 2.2; void q;
    return s + mann({ ...P.roll, rot }, x + (.13 - (.13 * Math.cos(rot) - .1 * Math.sin(rot))) * m, H0 * .62 - (.1 - (.13 * Math.sin(rot) + .1 * Math.cos(rot))) * m, m, gelb);
  },
  geschichte(a, b, t, W, H0) { // Sprossen schließen sich von unten nach oben, die Figur klettert
    const n = 9, h = H0 / n; let s = ''; for (let i = 0; i < n; i++) { const k = kub(a * 1.7 - i / n * .7), l = kub(b * 1.7 - i / n * .7), d = (h + 1.5) * (k - l), y = H0 - (i + .5) * h; if (d > .1) s += `<rect x="-20" y="${f(y - d / 2)}" width="${W + 40}" height="${f(d)}" rx="${f(Math.min(d / 2, 16 * (1 - k + l) + .01))}" fill="${i % 2 ? '#e6bb80' : H}"/>`; }
    const m = Math.min(H0 * .25, W * .3), z = t * 9, c = Math.sin(z); return s + mann({ sl: 2.55 + c * .4, sr: 2.55 - c * .4, el: .4 - c * .25, er: .4 + c * .25, hl: 1.1 + c * .5, hr: 1.1 - c * .5, kl: -1.3 - c * .5, kr: -1.3 + c * .5, hd: .25, sp: -.08 }, W / 2, H0 * 1.25 - H0 * 1.55 * t, m, BUNT);
  },
  verein(a, b, t, W, H0) { // Der Mittelkreis des Spielfelds geht auf
    const x = W / 2, y = H0 / 2, G = Math.hypot(W, H0) / 2 + 40, r = G * kub(a), l = G * kub(b), kr = (q) => `M${f(x - q)} ${f(y)}a${f(q)} ${f(q)} 0 1 0 ${f(2 * q)} 0a${f(q)} ${f(q)} 0 1 0 ${f(-2 * q)} 0z`, m = Math.min(H0 * .24, W * .3), o = Math.sin(t * Math.PI), j = weich(o * 1.2);
    return `<path fill-rule="evenodd" fill="${Hi}" d="${kr(r)}${l > .1 ? kr(l) : ''}"/><circle cx="${f(x)}" cy="${f(y)}" r="${f(Math.max(0, r - 18))}" fill="none" stroke="#fff" stroke-width="7" opacity="${b > 0 ? 0 : 1}"/>${l > 1 ? `<circle cx="${f(x)}" cy="${f(y)}" r="${f(l + 18)}" fill="none" stroke="${R}" stroke-width="7"/>` : ''}` + (o > .12 ? mann({ sl: Math.PI - .7 * j, sr: Math.PI + .7 * j, hl: .6 * j, hr: -.6 * j, fu: j }, x, y + .1 * m - .3 * m * j, m * weich(o * 2.2), weiss) : '');
  },
  programm(a, b, t, W, H0) { // Ein Schwung an den Ringen zieht die Fläche mit
    const x = W / 2, y = -H0 * .18, G = Math.hypot(W, H0) * 1.3, w0 = -1.62, w = w0 - 2 * w0 * kub(a), v = w0 - 2 * w0 * kub(b), pt = (q) => `${f(x + Math.sin(q) * G)} ${f(y + Math.cos(q) * G)}`; let p = `M${f(x)} ${f(y)}`; for (let i = 0; i <= 16; i++) p += 'L' + pt(v + (w - v) * i / 16);
    const q = (b > 0 ? v : w), L = H0 * .5, m = Math.min(H0 * .24, W * .3), gx = x + Math.sin(q) * L, gy = y + Math.cos(q) * L, d = .955 * m; return `<path d="${p}z" fill="${R}"/><path d="M${f(x)} ${f(y)}L${f(gx)} ${f(gy)}" stroke="${T}" stroke-width="5"/>` + mann({ rot: q, sl: Math.PI, sr: Math.PI, hl: .3 + q * .35, hr: .2 + q * .35, kl: -.1, kr: -.15, fu: 1 }, gx + Math.sin(q) * d, gy + Math.cos(q) * d, m, weiss) + `<circle cx="${f(gx + Math.sin(q) * 10)}" cy="${f(gy + Math.cos(q) * 10)}" r="17" fill="none" stroke="${H}" stroke-width="7"/>`;
  },
  mitglied(a, b, t, W, H0) { // Absprung vom Brett: Die Fläche schnellt nach oben
    const c = H0 * .28, o = H0 - (H0 + c) * kub(a), u = H0 + c - (H0 + 2 * c) * kub(b), m = Math.min(H0 * .25, W * .3), y = H0 * 1.1 - H0 * 1.35 * (1 - (1 - t) ** 1.5); return `<path d="M0 ${f(Math.max(o + c * (1 - kub(a)) * .9, o))}Q${f(W / 2)} ${f(o - c * .9)} ${W} ${f(o + c * (1 - kub(a)) * .9)}V${f(Math.max(u, o))}Q${f(W / 2)} ${f(u - c)} 0 ${f(Math.max(u, o))}z" fill="${B}"/>` + mann(folge([[0, { sl: .9, sr: .9, hl: .9, hr: .9, kl: -1.5, kr: -1.5 }], [.25, { ...P.hoch, fu: 1 }], [.6, { ...P.hoch, hl: .7, kl: -1.2, hr: -.4, kr: -.6, fu: 1 }], [1, { ...P.hoch, fu: 1 }]], t), W / 2, y, m, gelb);
  },
  kontakt(a, b, t, W, H0) { // Der Hallenvorhang fällt in Bahnen, die Figur läuft vorbei
    const n = W < 700 ? 6 : 10, w = W / n; let s = ''; for (let i = 0; i < n; i++) { const o = (H0 + 60) * kub(a * 1.6 - i / n * .6), u = (H0 + 60) * kub(b * 1.6 - i / n * .6); if (o - u > .5) s += `<rect x="${f(i * w - .5)}" y="${f(u - 30)}" width="${f(w + 1)}" height="${f(o - u)}" rx="${f(14 * (1 - kub(a * 1.6 - i / n * .6) + (u > 1 ? 1 : 0)) + .01)}" fill="${i % 2 ? '#0e2850' : T}"/>`; }
    const m = Math.min(H0 * .22, W * .28); return s + mann(lauf(t * 4.4), -m + (W + 2 * m) * t, H0 * .72, m, BUNT, { zw: -.7 });
  },
  sonst(a, b, t, W, H0) { // Eine Feldlinie wischt über die Seite
    const v = (W + 40) * kub(a) - 20, h = (W + 40) * kub(b) - 20; return `<rect x="${f(h)}" width="${f(Math.max(0, v - h))}" height="${H0}" fill="${K}"/><path d="M${f(b > 0 ? h : v)} 0V${H0}" stroke="${R}" stroke-width="8"/>`;
  },
};
let lauft = null;
export function wechsel(seite, tauschen) {
  if (lauft) { lauft.ende(true); }
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('class', 'uebergang'); s.setAttribute('aria-hidden', 'true'); document.body.append(s); const W = s.clientWidth || innerWidth, H0 = s.clientHeight || innerHeight, art = ART[seite] || ART.sonst, D = seite in ART ? 1050 : 700; let vor = 0, t = 0, getauscht = false, raf = 0;
  const ich = { ende(sofort) { cancelAnimationFrame(raf); if (!getauscht) { getauscht = true; if (!sofort) tauschen(); } s.remove(); if (lauft === ich) lauft = null; } }; lauft = ich;
  const bild = (z) => { t = Math.min(1, t + (vor ? Math.min(34, z - vor) : 0) / D); vor = z; if (t >= .47 && !getauscht) { s.innerHTML = art(1, 0, t, W, H0); getauscht = true; tauschen(); } else s.innerHTML = art(Math.min(1, t / .46), Math.max(0, (t - .52) / .48), t, W, H0); if (t >= 1) return ich.ende(); raf = requestAnimationFrame(bild); };
  raf = requestAnimationFrame(bild);
  setTimeout(() => lauft === ich && ich.ende(), D * 3); // Sicherheitsnetz, falls der Browser keine Bilder zeichnet
}
