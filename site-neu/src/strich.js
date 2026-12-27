// Vektorfigur aus derselben Haltung wie in 3D. Liefert SVG-Pfade, y zeigt nach unten.
import { M, NULL } from './pose.js';
const r2 = (v) => Math.round(v * 100) / 100;
function kapsel(x1, y1, a, x2, y2, b) { // zwei Kreise mit Tangenten
  const dx = x2 - x1, dy = y2 - y1, d = Math.hypot(dx, dy); if (d <= Math.abs(a - b)) { const g = a > b, x = g ? x1 : x2, y = g ? y1 : y2, r = Math.max(a, b); return `M${r2(x - r)} ${r2(y)}a${r2(r)} ${r2(r)} 0 1 0 ${r2(2 * r)} 0a${r2(r)} ${r2(r)} 0 1 0 ${r2(-2 * r)} 0z`; }
  const w = Math.atan2(dy, dx), k = Math.acos((a - b) / d), p = (x, y, r, s) => `${r2(x + Math.cos(w + s * k) * r)} ${r2(y + Math.sin(w + s * k) * r)}`;
  return `M${p(x1, y1, a, 1)}A${r2(a)} ${r2(a)} 0 ${a > b ? 1 : 0} 1 ${p(x1, y1, a, -1)}L${p(x2, y2, b, -1)}A${r2(b)} ${r2(b)} 0 ${b > a ? 1 : 0} 1 ${p(x2, y2, b, 1)}z`;
}
export const BUNT = { haut: '#e6b48d', fern: '#cf9870', hemd: '#ff4a1c', hose: '#0b2140', haar: '#2b1d18', schuh: '#fff' };
export const TON = (c) => ({ haut: c, fern: c, hemd: c, hose: c, haar: c, schuh: c });
// p: Haltung, x/y: Hüfte in Zeichenkoordinaten, m: Pixel je Meter, frei: Liste von [Farbe, Pfad]
export function figur(p, x, y, m, f = BUNT, { zopf = true, zw = 0, kipp = 0, spiegel = 1 } = {}) {
  const q = { ...NULL, ...p }, fl = q.fl ?? -q.fu * 1.15, fr = q.fr ?? -q.fu * 1.15, aus = [], R = q.rot + kipp;
  const P = (o, w, l) => [o[0] + Math.sin(w) * l, o[1] + Math.cos(w) * l], X = (v) => x + v[0] * m * spiegel, Y = (v) => y + v[1] * m; // Winkel 0 = nach unten, plus = nach vorne
  const teil = (c, a, ra, b, rb) => aus.push([c, kapsel(X(a), Y(a), ra * m, X(b), Y(b), rb * m)]);
  const H = [0, 0], T = P(H, R + Math.PI, .1), t = R + q.sp, sch = P(T, t + Math.PI, .31), hals = P(T, t + Math.PI, .42), kopf = P(hals, t + q.hd + Math.PI, .15), oben = P(hals, t + q.hd + Math.PI, .02);
  const bein = (h, k, fu, nah) => { const hu = P(H, R, .03), a = R + h, kn = P(hu, a, M.schenkel), b = a + k, kz = P(hu, a, .19), an = P(kn, b, .36), s = b + Math.PI / 2 + fu, ze = P(an, s, .13), he = P(an, s, -.035); teil(nah ? f.haut : f.fern, kn, .058, an, .036); teil(nah ? f.haut : f.fern, kz, .07, kn, .058); teil(f.hose, hu, .098, kz, .083); const u = P(he, b, .035), v = P(ze, b, .03); teil(f.schuh, u, .036, v, .026); };
  const arm = (s, e, nah) => { const a = t + s, el = P(sch, a, M.ober), b = a + e, ha = P(el, b, .25), ae = P(sch, a, .11), c = nah ? f.haut : f.fern; teil(c, sch, .048, el, .038); teil(c, el, .038, ha, .032); teil(f.hemd, sch, .058, ae, .056); };
  arm(q.sl, q.el, 0); bein(q.hl, q.kl, fl, 0); bein(q.hr, q.kr, fr, 1);
  teil(f.hose, H, .1, P(H, R + Math.PI, .05), .092); teil(f.hemd, P(T, t + Math.PI, -.01), .088, P(T, t + Math.PI, .27), .1); teil(f.haut, P(T, t + Math.PI, .33), .045, oben, .042);
  if (zopf) { const w = t + q.hd, a = [kopf[0] - Math.cos(w) * .1 + Math.sin(w) * -.05, kopf[1] - Math.sin(w) * -.0 - Math.cos(w) * .05 + Math.sin(w) * .1], b = [a[0] - .1 * Math.cos(zw) - .02, a[1] + .13 + .1 * Math.sin(-zw)]; teil(f.haar, a, .036, b, .014); }
  const w = t + q.hd, vorn = [Math.cos(w), -Math.sin(w)], auf = [-Math.sin(w), -Math.cos(w)], K = (a, b) => [kopf[0] + vorn[0] * a + auf[0] * b, kopf[1] + vorn[1] * a + auf[1] * b];
  teil(f.haar, K(-.012, .018), .104, K(-.02, .03), .1); teil(f.haut, K(.026, -.022), .083, K(.034, -.012), .08); arm(q.sr, q.er, 1);
  return aus;
}
export const alsSvg = (l) => { const o = []; for (const [c, d] of l) { const e = o[o.length - 1]; if (e && e[0] === c) e[1] += d; else o.push([c, d]); } return o.map(([c, d]) => `<path fill="${c}" d="${d}"/>`).join(''); };
