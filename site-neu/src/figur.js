// Turnfigur mit Gelenken. Blickt in Richtung +X. Winkel in Radiant: 0 = Glied hängt nach unten, plus = nach vorne.
import * as THREE from 'three';

const M = { ober: .27, unter: .26, schenkel: .4, wade: .4, rumpf: .46 };
export const MASSE = M;
const NULL = { rot: 0, sp: 0, hd: 0, sl: 0, sr: 0, el: 0, er: 0, hl: 0, hr: 0, kl: 0, kr: 0, ab: .1, lb: .05 };
const KEYS = Object.keys(NULL);

const geo = {};
function glied(r1, r2, l) {
  const k = [r1, r2, l].join();
  if (!geo[k]) {
    const p = [];
    for (let i = 0; i <= 6; i++) { const a = (i / 6) * Math.PI / 2; p.push(new THREE.Vector2(Math.sin(a) * r2, -l - Math.cos(a) * r2)); }
    for (let i = 1; i < 6; i++) { const t = i / 6; p.push(new THREE.Vector2((r2 + (r1 - r2) * t) * (1 + .12 * Math.sin(t * Math.PI)), -l + l * t)); }
    for (let i = 0; i <= 6; i++) { const a = (i / 6) * Math.PI / 2; p.push(new THREE.Vector2(Math.cos(a) * r1, Math.sin(a) * r1)); }
    geo[k] = new THREE.LatheGeometry(p, 14);
  }
  return geo[k];
}
const mat = (c) => new THREE.MeshStandardMaterial({ color: c, roughness: .72 });
const HAUT = mat('#e9c6a4'), HAUT2 = mat('#a9744f'), HOSE = mat('#0b2140');
const TRIKOT = { blau: mat('#2f6df0'), rot: mat('#ff4a1c'), weiss: mat('#f6f8fa'), gelb: mat('#f6b73c') };
const HAAR = [mat('#3a2a22'), mat('#7a4d2b'), mat('#1d1a1c')];

export class Figur {
  constructor({ trikot = 'blau', scale = 1, haut = 0, haar = 0 } = {}) {
    const h = haut ? HAUT2 : HAUT, t = TRIKOT[trikot];
    this.root = new THREE.Group(); this.root.scale.setScalar(scale); this.scale = scale;
    this.dreh = new THREE.Group(); this.root.add(this.dreh);
    this.leib = new THREE.Group(); this.dreh.add(this.leib);
    const add = (p, g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = true; p.add(o); return o; };
    const grp = (p, x, y, z) => { const o = new THREE.Group(); o.position.set(x, y, z); o.rotation.order = 'ZXY'; p.add(o); return o; };
    add(this.leib, new THREE.SphereGeometry(.125, 16, 12), HOSE).scale.set(.88, .85, 1.12);
    this.rumpf = grp(this.leib, 0, .02, 0);
    const tg = new THREE.LatheGeometry([[0, -.03], [.1, -.02], [.108, .06], [.112, .16], [.134, .28], [.142, .36], [.118, .42], [.06, .455], [0, .46]].map(a => new THREE.Vector2(...a)), 18);
    add(this.rumpf, tg, t).scale.set(.78, 1, 1.12);
    this.kopf = grp(this.rumpf, 0, .45, 0);
    add(this.kopf, new THREE.CylinderGeometry(.045, .052, .1, 10), h, 0, .03, 0);
    add(this.kopf, new THREE.SphereGeometry(.112, 18, 14), h, .012, .165, 0).scale.set(.98, 1.12, .9);
    const hr = add(this.kopf, new THREE.SphereGeometry(.12, 18, 12, 0, Math.PI * 2, 0, Math.PI * .52), HAAR[haar], -.012, .18, 0); hr.scale.set(1, 1.08, .94); hr.rotation.z = .42;
    if (haar === 1) add(this.kopf, new THREE.SphereGeometry(.05, 10, 8), HAAR[1], -.125, .245, 0);
    this.g = {};
    for (const [s, z] of [['l', -1], ['r', 1]]) {
      const a = grp(this.rumpf, 0, .39, z * .165), b = grp(a, 0, -M.ober, 0);
      add(a, glied(.05, .037, M.ober), h); add(a, glied(.057, .047, .09), t); add(b, glied(.038, .028, M.unter - .05), h); add(b, new THREE.SphereGeometry(.037, 10, 8), h, 0, -M.unter + .01, 0);
      const c = grp(this.leib, 0, -.03, z * .078), d = grp(c, 0, -M.schenkel, 0);
      add(c, glied(.079, .052, M.schenkel), h); add(c, glied(.09, .078, .13), HOSE); add(d, glied(.053, .034, M.wade - .04), h);
      const f = add(d, glied(.042, .034, .13), h, -.02, -M.wade + .015, 0); f.rotation.z = Math.PI / 2; f.name = 'fuss';
      this.g['s' + s] = a; this.g['e' + s] = b; this.g['h' + s] = c; this.g['k' + s] = d; this.g['f' + s] = f;
    }
    this.dreh.position.set(0, 0, 0);
    this.p = { ...NULL };
  }
  // Drehpunkt für Rollen und Salto relativ zur Hüfte
  drehpunkt(x, y) { this.dreh.position.set(x, y, 0); this.leib.position.set(-x, -y, 0); }
  pose(p) {
    const q = { ...NULL, ...p }, g = this.g; this.p = q;
    this.dreh.rotation.z = q.rot; this.rumpf.rotation.z = q.sp; this.kopf.rotation.z = q.hd;
    g.sl.rotation.set(q.ab, 0, q.sl); g.sr.rotation.set(-q.ab, 0, q.sr); g.el.rotation.z = q.el; g.er.rotation.z = q.er;
    g.hl.rotation.set(q.lb, 0, q.hl); g.hr.rotation.set(-q.lb, 0, q.hr); g.kl.rotation.z = q.kl; g.kr.rotation.z = q.kr;
  }
  spitze(an) { const w = an ? 0 : Math.PI / 2; this.g.fl.rotation.z = this.g.fr.rotation.z = w; }
}
export const STAND = .86;             // Hüfthöhe im Stand
export const P = {
  stand: { sl: .06, sr: -.06, el: .15, er: .15 },
  hoch: { sl: 3.0, sr: 3.0, ab: .22 },
  hocke: { sp: -.75, hd: .35, hl: 1.95, hr: 1.95, kl: -2.35, kr: -2.35, sl: 1.5, sr: 1.5, el: .1, er: .1 },
  roll: { sp: -1.15, hd: -.7, hl: 2.25, hr: 2.25, kl: -2.2, kr: -2.2, sl: 1.9, sr: 1.9, el: .3, er: .3 },
};
export function misch(a, b, t) { const o = {}; for (const k of KEYS) o[k] = (a[k] ?? NULL[k]) + ((b[k] ?? NULL[k]) - (a[k] ?? NULL[k])) * t; return o; }
export const weich = (t) => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
// Bilderfolge: [[zeit, pose], …]
export function folge(k, t) {
  if (t <= k[0][0]) return misch(k[0][1], k[0][1], 0);
  for (let i = 1; i < k.length; i++) if (t < k[i][0]) return misch(k[i - 1][1], k[i][1], weich((t - k[i - 1][0]) / (k[i][0] - k[i - 1][0])));
  const e = k[k.length - 1][1]; return misch(e, e, 0);
}
export function lauf(weg, kraft = 1) {
  const f = weg * 3.6, s = Math.sin(f), c = Math.cos(f), a = kraft;
  return { sp: -.14 * a, hl: s * .85 * a, hr: -s * .85 * a, kl: (-.35 - Math.max(0, -c) * 1.25) * a, kr: (-.35 - Math.max(0, c) * 1.25) * a, sl: -s * .9 * a, sr: s * .9 * a, el: 1.35 * a, er: 1.35 * a, hub: Math.abs(c) * .05 * a };
}
// Arme so beugen, dass die Hand im Abstand d über der Schulter greift
export function armZug(d) {
  const a = M.ober, b = M.unter, x = Math.min(a + b - .005, Math.max(.12, d));
  const A = Math.acos((a * a + x * x - b * b) / (2 * a * x)), E = Math.PI - Math.acos((a * a + b * b - x * x) / (2 * a * b));
  return { s: Math.PI - A, e: E };
}
