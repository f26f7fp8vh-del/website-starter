// Haltungen und Kurven, gemeinsam für 3D-Figuren, Scroll-Läufer und Vektorgrafiken.
// Winkel in Radiant: 0 = Glied hängt nach unten, plus = nach vorne.
export const M = { ober: .27, unter: .275, schenkel: .4, wade: .4 };
export const NULL = { rot: 0, sp: 0, hd: 0, sl: 0, sr: 0, el: 0, er: 0, hl: 0, hr: 0, kl: 0, kr: 0, ab: .1, lb: .05, fu: 0, fl: null, fr: null, rx: 0 };
const KEYS = Object.keys(NULL), roh = (p, k) => p[k] ?? (k === 'fl' || k === 'fr' ? -(p.fu ?? 0) * 1.15 : NULL[k]);
export const klemm = (v, a, b) => Math.min(b, Math.max(a, v)), stufe = (a, b, v) => { const t = klemm((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const STAND = .86;             // Hüfthöhe im Stand
export const P = {
  stand: { sl: .06, sr: -.06, el: .15, er: .15 },
  hoch: { sl: 3.0, sr: 3.0, ab: .16, hd: .08 },
  hocke: { sp: -.75, hd: .35, hl: 1.95, hr: 1.95, kl: -2.35, kr: -2.35, sl: 1.5, sr: 1.5, el: .1, er: .1 },
  roll: { sp: -1.15, hd: -.7, hl: 2.25, hr: 2.25, kl: -2.2, kr: -2.2, sl: 1.9, sr: 1.9, el: .3, er: .3, fu: .5 },
};
export function misch(a, b, t) { const o = {}; for (const k of KEYS) o[k] = roh(a, k) + (roh(b, k) - roh(a, k)) * t; return o; }
// Ruckfrei: Geschwindigkeit und Beschleunigung sind an beiden Enden null
export const weich = (t) => { t = klemm(t, 0, 1); return t * t * t * (t * (6 * t - 15) + 10); };
// Kurve durch Stützwerte [[zeit, wert], …]: läuft durch, statt an jedem Punkt anzuhalten, und schwingt nicht über
function kurve(z, w, t, i) {
  const n = z.length, d = (j) => (w(j + 1) - w(j)) / (z[j + 1] - z[j]), m = (j) => { if (j === 0 || j === n - 1) return 0; const a = d(j - 1), b = d(j); return a * b <= 0 ? 0 : 2 * a * b / (a + b); };
  const h = z[i + 1] - z[i], u = (t - z[i]) / h, a = w(i), b = w(i + 1), u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * a + (u3 - 2 * u2 + u) * h * m(i) + (3 * u2 - 2 * u3) * b + (u3 - u2) * h * m(i + 1);
}
export function wert(k, t) { const n = k.length; if (t <= k[0][0]) return k[0][1]; if (t >= k[n - 1][0]) return k[n - 1][1]; let i = 0; while (t >= k[i + 1][0]) i++; return kurve(k.map(e => e[0]), j => k[j][1], t, i); }
// Bilderfolge: [[zeit, pose], …]
export function folge(k, t) {
  const n = k.length; if (t <= k[0][0]) return misch(k[0][1], k[0][1], 0); if (t >= k[n - 1][0]) return misch(k[n - 1][1], k[n - 1][1], 0);
  let i = 0; while (t >= k[i + 1][0]) i++; const z = k.map(e => e[0]), o = {}; for (const q of KEYS) o[q] = kurve(z, j => roh(k[j][1], q), t, i); return o;
}
export function lauf(weg, kraft = 1) {
  const f = weg * 3.6, s = Math.sin(f), c = Math.cos(f), a = kraft, knie = (v) => -.3 - 1.35 * Math.max(0, -v) ** 1.4;
  return { sp: (-.13 - .03 * Math.cos(2 * f)) * a, hd: .08 * a, hl: (s * .8 + .12) * a, hr: (-s * .8 + .12) * a, kl: knie(c) * a, kr: knie(-c) * a, sl: -Math.sin(f - .25) * .85 * a, sr: Math.sin(f - .25) * .85 * a, el: (1.35 - .25 * s) * a, er: (1.35 + .25 * s) * a, fl: -.45 * Math.max(0, -c) * a, fr: -.45 * Math.max(0, c) * a, hub: .045 * a * (.5 - .5 * Math.cos(2 * f)) };
}
// Arme so beugen, dass die Hand im Abstand d über der Schulter greift
export function armZug(d) {
  const a = M.ober, b = M.unter, x = Math.min(a + b - .005, Math.max(.12, d));
  const A = Math.acos((a * a + x * x - b * b) / (2 * a * x)), E = Math.PI - Math.acos((a * a + b * b - x * x) / (2 * a * b));
  return { s: Math.PI - A, e: E };
}
// Zwei Glieder auf einen Punkt richten: d = [vor, hoch] ab Gelenk. knick +1 = Ellbogen, -1 = Knie
export function greif(vor, hoch, a = M.ober, b = M.unter, knick = 1) {
  const x = klemm(Math.hypot(vor, hoch), .1, a + b - .004), A = Math.acos(klemm((a * a + x * x - b * b) / (2 * a * x), -1, 1)), E = Math.PI - Math.acos(klemm((a * a + b * b - x * x) / (2 * a * b), -1, 1)); return { s: Math.atan2(vor, -hoch) - A * knick, e: E * knick };
}
// Gedämpfte Feder ohne Überschwingen: startet und stoppt weich
export function feder(o, k, ziel, dt, zeit, max = 1e9) { const w = 2 / zeit, x = w * dt, e = 1 / (1 + x + .48 * x * x + .235 * x * x * x), v = k + 'V', d = klemm(o[k] - ziel, -max * zeit, max * zeit), t = ((o[v] || 0) + w * d) * dt; const z = o[k] - d; o[v] = ((o[v] || 0) - w * t) * e; o[k] = z + (d + t) * e; if (Math.abs(o[k] - ziel) < 2e-4 && Math.abs(o[v]) < 2e-4) { o[k] = ziel; o[v] = 0; } }
