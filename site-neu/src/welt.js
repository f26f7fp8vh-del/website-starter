// 3D-Welt des Rundgangs: lädt die Blender-Halle, bewegt Kamera und Figuren.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Figur, P, STAND, MASSE, misch, weich, folge, lauf, armZug } from './figur.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const klemm = (v, a, b) => Math.min(b, Math.max(a, v));
// Kamera je Station: Standort, Blickpunkt, Anker der Beschriftung
export const KAMERA = [
  { pos: V(11, 24, 33), ziel: V(0, 2.6, -7.2) },
  { pos: V(-2.4, 2.9, 8.6), ziel: V(-5, .55, 2.9), anker: V(-5.6, .12, 3.85) },
  { pos: V(3.4, 2.9, 11.6), ziel: V(2.7, 1.25, 3.1), anker: V(2.1, .2, 3.45) },
  { pos: V(10.6, 3.3, 3.6), ziel: V(6.5, 1.15, -.8), anker: V(6.6, 2.32, -3.1) },
  { pos: V(6.2, 3.5, 3.4), ziel: V(1, 2.75, -2), anker: V(.75, 4.5, -2) },
  { pos: V(-2.6, 2.6, .8), ziel: V(-8.8, 2.05, -1.95), anker: V(-8.75, .45, -.62) },
  { pos: V(5.6, 14.4, -4.2), ziel: V(-1.4, 9.6, -19.6), anker: V(-4.6, 9.15, -17.5) },
];
export const MARKER = [null, V(-5, 1.5, 2.9), V(3.4, 1.9, 3.1), V(6.7, 2.7, -1.2), V(1, 3.7, -2), V(-8.7, 3.6, -1.95), V(-2.5, 13.3, -20.4)];
const MATTE = .1;

export class Welt {
  constructor(canvas, { still = false } = {}) {
    this.canvas = canvas; this.still = still; this.s = 0; this.sZiel = 0; this.t = 0; this.aktiv = true;
    this.dreh = { x: 0, y: 0, zx: 0, zy: 0 };
    this.brett = true; this.brettA = 1; this.saison = 'klettern'; this.jahr = 12; this.klettern = 12;
    this.ring = { w: .32, v: 0, wert: 0 }; this.intro = 1; this.einstieg = null;
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 1.02;
    this.pr = Math.min(devicePixelRatio || 1, 2); r.setPixelRatio(this.pr);
    const s = this.scene = new THREE.Scene();
    const pm = new THREE.PMREMGenerator(r); s.environment = pm.fromScene(new RoomEnvironment(), .04).texture; s.environmentIntensity = .42; pm.dispose();
    s.add(new THREE.HemisphereLight('#eaf3ff', '#c79a68', .95));
    const l = this.sonne = new THREE.DirectionalLight('#fff1dc', 2.5); l.position.set(12, 25, 17); l.target.position.set(0, 2, -7); l.castShadow = true;
    l.shadow.mapSize.set(2048, 2048); Object.assign(l.shadow.camera, { left: -19, right: 19, top: 20, bottom: -18, near: 2, far: 62 }); l.shadow.bias = -.0006; l.shadow.normalBias = .035; l.shadow.radius = 3;
    s.add(l, l.target);
    this.cam = new THREE.PerspectiveCamera(32, 1, .2, 140);
    this.o = {}; this.figuren = []; this.hoch = [];
  }
  async laden(url, fortschritt) {
    const a = await fetch(url); if (!a.ok) throw new Error('Modell ' + a.status);
    const ges = +a.headers.get('content-length') || 0, teile = []; let n = 0; const rd = a.body.getReader();
    for (;;) { const { done, value } = await rd.read(); if (done) break; teile.push(value); n += value.length; fortschritt?.(Math.min(1, n / Math.max(ges, 935000))); }
    const buf = await new Blob(teile).arrayBuffer();
    const g = await new GLTFLoader().parseAsync(buf, '');
    const obj = {}; g.scene.updateMatrixWorld(true); g.scene.traverse(o => { if (o.isMesh) obj[o.name] = o; });
    const matte = (r, m = 0) => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: r, metalness: m });
    const stoff = { Boden: matte(.48), Geraete: matte(.45), Glas: new THREE.MeshStandardMaterial({ color: '#cfe6fb', roughness: .1, transparent: true, opacity: .45 }), Fenster: new THREE.MeshStandardMaterial({ color: '#ffe3a6', emissive: '#ffbf5a', emissiveIntensity: .55 }) }, rest = matte(.82);
    this.w = new THREE.Group(); this.scene.add(this.w);
    for (const n in obj) {
      const m = obj[n]; if (n === 'Baum') continue;
      m.material = stoff[n] || rest; m.castShadow = !['Boden', 'Glas', 'Gelaende'].includes(n); m.receiveShadow = true;
      const p = new THREE.Group(); p.name = n; p.attach(m); this.w.add(p); this.o[n] = p;   // Weltkoordinaten bleiben erhalten
    }
    // Ringe: Drehpunkt am Querbalken
    this.pendel = new THREE.Group(); this.pendel.position.set(1, 5.85, -2); this.w.add(this.pendel);
    for (const n of ['Ring_L', 'Ring_R']) { this.o[n].position.set(-1, -5.85, 2); this.pendel.add(this.o[n]); }
    for (let i = 1; i <= 12; i++) { const m = this.o['Sprosse_' + String(i).padStart(2, '0')].children[0]; m.material = new THREE.MeshStandardMaterial({ color: '#ecd0a2', roughness: .6 }); (this.sprossen ||= []).push(m); }
    const strahl = new THREE.Raycaster(), gel = this.o.Gelaende.children[0];
    this.boden = (x, z) => { strahl.set(V(x, 30, z), V(0, -1, 0)); const h = strahl.intersectObject(gel)[0]; return h ? h.point.y : 0; };
    this.baeume(obj.Baum, rest); this.linien(); this.leute(); this.fertig = true; this.groesse();
  }
  baeume(m, stoff) {
    const g = m.geometry.clone(); { const a = g.attributes.position, v = new Float32Array(a.count * 3), q = V(); for (let i = 0; i < a.count; i++) q.fromBufferAttribute(a, i).applyMatrix4(m.matrixWorld).toArray(v, i * 3); g.setAttribute('position', new THREE.BufferAttribute(v, 3)); } const pl = []; let k = 11; const zf = () => (k = (k * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 900 && pl.length < 92; i++) {
      const x = -12 + 24 * zf(), z = -8.6 - 16.6 * zf(), weg = this.wegX(z);
      if (Math.abs(x - weg) < 1.5 || Math.hypot((x + 2) / 6.6, (z + 19.2) / 4.4) < 1 || (z < -12 && z > -18 && Math.abs(x + 1.5) < 3.6)) continue;
      if (pl.some(q => Math.hypot(q[0] - x, q[1] - z) < 1.15) || Math.hypot(x / 13.2, (z + 8.7) / 17.6) > .97) continue;
      pl.push([x, z, .75 + zf() * .75, zf() * 6]);
    }
    const im = this.baum = new THREE.InstancedMesh(g, stoff, pl.length), M = new THREE.Matrix4(), Q = new THREE.Quaternion();
    pl.forEach((p, i) => { Q.setFromAxisAngle(V(0, 1, 0), p[3]); M.compose(V(p[0], this.boden(p[0], p[1]), p[1]), Q, V(p[2], p[2] * 1.1, p[2])); im.setMatrixAt(i, M); });
    im.castShadow = im.receiveShadow = true; this.w.add(im);
  }
  wegX(z) { const t = klemm((-z - 5.6) / 12.6, 0, 1); return 5.8 - 5.0 * weich(t) + Math.sin(t * Math.PI * 2) * 1.5; }
  band(punkte, breite, farbe, hoehe, geschlossen) {
    const pos = [], a = [], idx = []; const n = punkte.length; let L = 0; const len = [0];
    for (let i = 1; i < n; i++) len.push(L += punkte[i].distanceTo(punkte[i - 1]));
    for (let i = 0; i < n; i++) {
      const v = geschlossen ? punkte[(i + n - 2) % (n - 1)] : punkte[Math.max(0, i - 1)], w = geschlossen ? punkte[(i + 1) % (n - 1)] : punkte[Math.min(n - 1, i + 1)], d = w.clone().sub(v).setY(0).normalize(), q = V(-d.z, 0, d.x).multiplyScalar(breite / 2);
      const p = punkte[i]; pos.push(p.x + q.x, p.y + hoehe, p.z + q.z, p.x - q.x, p.y + hoehe, p.z - q.z); a.push(len[i] / L, len[i] / L);
      if (i) { const k = i * 2; idx.push(k - 2, k, k - 1, k, k + 1, k - 1); }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aT', new THREE.Float32BufferAttribute(a, 1)); g.setIndex(idx);
    g.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
    const u = { value: 1 }, m = new THREE.MeshStandardMaterial({ color: farbe, roughness: .6, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    m.onBeforeCompile = (s) => { s.uniforms.uP = u; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aT; varying float vT;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvT=aT;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uP; varying float vT;').replace('#include <clipping_planes_fragment>', 'if(vT>uP) discard;'); };
    const o = new THREE.Mesh(g, m); o.receiveShadow = true; o.userData.p = u; o.frustumCulled = false; this.w.add(o); return o;
  }
  linien() {
    const bogen = (x, z, r, a, b, n = 48) => Array.from({ length: n + 1 }, (_, i) => { const w = a + (b - a) * i / n; return V(x + Math.cos(w) * r, 0, z + Math.sin(w) * r); });
    const W = 8.55, D = 5.05, w = '#ffffff', b = '#1450c8', h = .012, Pi = Math.PI;
    this.feld = [
      this.band([V(-W, 0, -D), V(W, 0, -D), V(W, 0, D), V(-W, 0, D), V(-W, 0, -D)], .07, w, h, true),
      this.band([V(0, 0, -D), V(0, 0, D)], .06, w, h), this.band(bogen(0, 0, 1.8, 0, 2 * Pi, 80), .06, w, h, true),
      this.band([V(-W, 0, -3.9), ...bogen(-W + .4, 0, 3.9, -Pi / 2, Pi / 2, 60), V(-W, 0, 3.9)], .06, b, h * .7), this.band([V(W, 0, 3.9), ...bogen(W - .4, 0, 3.9, Pi / 2, Pi * 1.5, 60), V(W, 0, -3.9)], .06, b, h * .7),
      this.band([V(-3.2, 0, -D), V(-3.2, 0, D)], .05, '#f6b73c', h * .8), this.band([V(3.2, 0, D), V(3.2, 0, -D)], .05, '#f6b73c', h * .8),
    ];
    // Leitlinie: durch die Stationen, zur Tür hinaus und den Berg hinauf
    const r = .95, p = [V(-8.2, 0, 1.55), V(4.2, 0, 1.55), ...bogen(4.2, 1.55 - r, r, Pi / 2, -Pi / 2, 24), V(-5.8, 0, -.35), ...bogen(-5.8, -.35 - 2.05, 2.05, Pi / 2, Pi * 1.5, 30), V(4.9, 0, -4.45), ...bogen(4.9, -5.35, .9, Pi / 2, 0, 12)];
    const f = []; for (let i = 1; i < p.length; i++) { const n = Math.ceil(p[i].distanceTo(p[i - 1]) / .25); for (let j = 0; j < n; j++) f.push(p[i - 1].clone().lerp(p[i], j / n)); }
    for (let z = -5.7; z > -18; z -= .16) { const x = this.wegX(z); f.push(V(x, Math.max(0, this.boden(x, z) + .03), z)); }
    this.weg = this.band(f, .13, '#ff4a1c', .02);
    // Flugbahn am Kasten: Punkte entlang der echten Hüftbewegung
    this.bahn = [true, false].map((mit) => {
      const im = new THREE.InstancedMesh(new THREE.SphereGeometry(.03, 10, 8), new THREE.MeshBasicMaterial({ color: '#ff4a1c' }), 24), M = new THREE.Matrix4();
      for (let i = 0; i < 24; i++) { const q = this.flug(i / 23, mit); im.setMatrixAt(i, M.makeTranslation(q.x, q.y, 3.1)); } im.frustumCulled = false; this.w.add(im); return im;
    });
  }
  flug(u, mit) { // Hüfte zwischen Absprung und Landung
    if (mit) { const h = u < .42 ? weich(u / .42 * .5 + .5) * 2 - 1 : 1; return { x: 2.35 + 3.0 * u, y: 1.05 + (2.18 - 1.05) * (1 - ((u - .42) / (u < .42 ? .42 : .58)) ** 2) + (u > .42 ? .05 * (u - .42) : 0) * h }; }
    if (u < .34) { const k = u / .34; return { x: 2.55 + .85 * k, y: .86 + .66 * k + .28 * Math.sin(k * Math.PI) }; }
    if (u < .62) return { x: 3.4, y: 1.52 + .4 * weich((u - .34) / .28) };
    const k = (u - .62) / .38; return { x: 3.4 + 1.7 * k, y: 1.92 + .22 * Math.sin(k * Math.PI) - .84 * k * k };
  }
  leute() {
    const f = (o) => { const x = new Figur(o); this.w.add(x.root); this.figuren.push(x); return x; };
    this.kinder = [f({ trikot: 'gelb', scale: .76, haar: 1 }), f({ trikot: 'rot', scale: .72, haut: 1, haar: 2 })];
    this.springer = f({ trikot: 'rot', scale: .95 });
    this.ringer = f({ trikot: 'weiss', haar: 2 }); this.pendel.add(this.ringer.root); this.ringer.root.rotation.y = -Math.PI / 2; this.ringer.root.position.set(0, -5.85 + 2.9 - .81, 0);
    this.zirkel = [f({ trikot: 'blau', haut: 1, haar: 2 }), f({ trikot: 'gelb', haar: 1 })];
    this.kletterer = f({ trikot: 'rot', haar: 1 }); this.kletterer.root.rotation.y = Math.PI;
    this.wiese = [f({ trikot: 'blau', haar: 1 }), f({ trikot: 'weiss', haar: 0, scale: .8 })];
  }
  beleben(t) {
    const nah = (i) => this.s < .6 || Math.abs(this.s - i) < 1.05;
    if (nah(1)) this.kinder.forEach((k, i) => this.rolle(k, t + i * 3.4, 2.52 + i * .78));
    if (nah(2)) this.sprung(t);
    if (nah(3)) this.runde(t);
    if (nah(4)) this.schwung();
    if (nah(5)) this.steigen(t);
    if (nah(6)) this.draussen(t);
  }
  rolle(k, t, z) {
    const D = 6.8, hin = Math.floor(t / D) % 2 === 0, u = t % D, sc = k.scale, b = MATTE;
    const x0 = -6.7, x1 = -3.5; let x = x0, y = STAND, rot = 0, p;
    if (u < 1.5) { p = folge([[.2, P.stand], [.8, P.hoch], [1.5, P.hocke]], u); y = STAND - .5 * weich((u - .8) / .7); x = x0 + .25 * weich((u - .8) / .7); }
    else if (u < 3.1) { const q = (u - 1.5) / 1.6, e = weich(q); rot = -2 * Math.PI * e; p = misch(P.hocke, P.roll, Math.min(1, Math.sin(q * Math.PI) * 2.2)); y = .36 - .06 * Math.sin(q * Math.PI); x = x0 + .25 + 2.1 * e; }
    else { p = folge([[3.1, P.hocke], [3.9, P.hoch], [4.7, P.hoch], [5.3, P.stand]], u); y = .36 + .5 * weich((u - 3.1) / .7); x = x0 + 2.35 + .85 * weich((u - 3.5) / 1.6); if (u > 3.9 && u < 5.1) p = misch(p, { ...lauf(x * 1.4, .55) }, Math.sin((u - 3.9) / 1.2 * Math.PI) * .8); }
    const wende = weich((u - 5.5) / 1); k.drehpunkt(.13, .1); k.pose({ ...p, rot });
    const X = hin ? x : x0 + x1 - x; k.root.position.set(X, b + y * sc, z); k.root.rotation.y = (hin ? 0 : Math.PI) + wende * Math.PI;
  }
  sprung(t) {
    const f = this.springer, D = 8.6, u = t % D, mit = this.brettS ?? this.brett; f.drehpunkt(.08, .08);
    if (u < .1) this.brettS = this.brett;                       // Wechsel gilt ab dem nächsten Anlauf
    const ab = mit ? 2.35 : 2.55; let x, y = STAND * .95, z = 3.1, ry = 0, p, rot = 0;
    const T1 = 1.7, T2 = mit ? 2.75 : 3.6, T3 = T2 + 1.1;
    if (u < T1) { const q = u / T1; x = -1.6 + (ab + 1.6) * (q * q * .35 + q * .65); const l = lauf(x * 1.05, Math.min(1, u * 3)); p = l; y += l.hub; if (mit) y += .19 * weich((x - 1.75) / .6); }
    else if (u < T2) {
      const q = (u - T1) / (T2 - T1), h = this.flug(q, mit); x = h.x; y = h.y;
      p = mit ? folge([[0, { sp: -.2, sl: 2.6, sr: 2.6, hl: -.15, hr: -.15, kl: -.2, kr: -.2 }], [.28, { sp: -.95, hd: .7, sl: 1.35, sr: 1.35, hl: .9, hr: .9, kl: -1.6, kr: -1.6 }], [.5, { sp: -.8, hd: .5, sl: 1.0, sr: 1.0, hl: 2.0, hr: 2.0, kl: -2.2, kr: -2.2 }], [.75, { sp: -.1, sl: 2.2, sr: 2.2, hl: .7, hr: .7, kl: -.7, kr: -.7, ab: .3 }], [1, { sp: -.3, sl: 1.5, sr: 1.5, hl: .5, hr: .5, kl: -.5, kr: -.5, ab: .4 }]], q)
        : folge([[0, { sl: 2, sr: 2, kl: -.3, kr: -.3 }], [.3, P.hocke], [.36, P.hocke], [.6, { ...P.stand, ab: .3 }], [.8, { sl: 2.2, sr: 2.2, ab: .4, hl: .3, hr: .3, kl: -.3, kr: -.3 }], [1, { sp: -.3, sl: 1.5, sr: 1.5, hl: .5, hr: .5, kl: -.5, kr: -.5 }]], q);
    } else if (u < T3) { const q = u - T2; x = this.flug(1, mit).x; p = folge([[0, { sp: -.3, sl: 1.5, sr: 1.5, hl: .5, hr: .5, kl: -.5, kr: -.5, ab: .4 }], [.18, { sp: -.55, hd: .3, sl: 1.4, sr: 1.4, hl: 1.15, hr: 1.15, kl: -1.35, kr: -1.35, ab: .3 }], [.7, P.hoch], [1.1, P.hoch]], q); y = .24 + STAND * .95 - .22 * Math.sin(klemm(q / .6, 0, 1) * Math.PI); }
    else { // Rückweg im Bogen, vorne an der Matte vorbei
      const q = weich((u - T3) / (D - T3) * .5) * 2, x0 = this.flug(1, mit).x, w = klemm((u - T3) / (D - T3), 0, 1), a = weich(w); void q;
      x = x0 + (-1.6 - x0) * a; z = 3.1 + 1.55 * Math.sin(Math.pow(w, .8) * Math.PI) ** .7; const e = Math.sin(w * Math.PI); const l = lauf(x * .95, Math.min(1, e * 2)); p = l; y += l.hub + .24 * (1 - weich((z - 3.95) / .35)) * (x > 4.2 ? 1 : 0);
      const w2 = Math.min(1, w + .01), xx = x0 + (-1.6 - x0) * weich(w2), zz = 3.1 + 1.55 * Math.sin(Math.pow(w2, .8) * Math.PI) ** .7; ry = Math.atan2(-(zz - z), xx - x); if (ry < -.01 && w > .5) ry += 0; if (w > .88) ry = ry * (1 - weich((w - .88) / .12)) + (ry < 0 ? -2 : 2) * Math.PI * weich((w - .88) / .12) * 0;
    }
    f.pose({ ...p, rot }); f.root.position.set(x, y, z); f.root.rotation.y = ry;
    this.brettA += ((this.brett ? 1 : 0) - this.brettA) * .08; const s = this.o.Sprungbrett; s.position.z = (1 - this.brettA) * 1.75; s.position.x = (1 - this.brettA) * -.4;
    const zeig = Math.abs(this.s - 2) < .55; this.bahn[0].visible = zeig && this.brett; this.bahn[1].visible = zeig && !this.brett;
  }
  runde(t) {
    const [a, b] = this.zirkel, kl = this.saison === 'klettern';
    a.root.visible = kl || this.s < .6; b.root.visible = !kl || this.s < .6;
    // Klettern: Klimmzug am Reck
    const z = (1 - Math.cos(t * 1.9)) / 2, d = .5 - .33 * weich(z), h = armZug(d); a.spitze(true); a.drehpunkt(0, 0);
    a.pose({ sl: h.s, sr: h.s, el: h.e, er: h.e, ab: .08, hl: .12, hr: .05, kl: -.35, kr: -.5, hd: .1 * z }); a.root.position.set(6.6 - .02, 2.34 - d - .41, -2.2);
    // Ski: seitliche Sprünge über die Langbank
    const q = t * 1.05, k = Math.floor(q), u = q - k, r = k % 2 ? 1 : -1, luft = klemm((u - .3) / .5, 0, 1), hh = Math.sin(luft * Math.PI), tief = u < .3 ? Math.sin(u / .3 * Math.PI) : u > .8 ? Math.sin((u - .8) / .2 * Math.PI) * .5 : 0;
    b.pose({ sp: -.45 - .25 * tief, hd: .35, hl: .75 + .5 * tief + .7 * hh, hr: .75 + .5 * tief + .7 * hh, kl: -1.15 - .6 * tief - .8 * hh, kr: -1.15 - .6 * tief - .8 * hh, sl: .9 - .5 * tief, sr: .9 - .5 * tief, el: .9, er: .9, ab: .35, lb: .02 });
    b.root.position.set(6.9, .74 - .13 * tief + .58 * hh, .55 + r * .62 * (1 - 2 * weich(luft)));
  }
  schwungHolen() { // Impuls wirkt nur nahe am tiefsten Punkt voll
    const r = this.ring, gut = Math.abs(r.w) < .24 || Math.abs(r.w) < Math.abs(r.max || .3) * .3; const dir = Math.sign(r.v) || 1;
    r.v += dir * (gut ? .24 : -.1); return gut;
  }
  pendelSchritt(dt) { const r = this.ring; const n = Math.max(1, Math.ceil(dt / .008)), d = dt / n; for (let i = 0; i < n; i++) { const vv = r.v; r.v += (-9.81 / 3 * Math.sin(r.w) - .035 * r.v) * d; r.w += r.v * d; if (vv * r.v < 0) r.max = Math.abs(r.w); } const g = .95; if (Math.abs(r.w) > g) { r.w = Math.sign(r.w) * g; r.v = 0; } if ((r.max || .3) < .12 && Math.abs(r.w) < .1) r.v += Math.sign(r.v || 1) * .01; }
  schwung() { const r = this.ring, f = this.ringer, k = klemm(-r.w * 1.1 + r.v * .28, -.6, .8); this.pendel.rotation.x = r.w; f.spitze(true); f.pose({ sl: Math.PI - .02, sr: Math.PI - .02, ab: -.16, sp: -k * .12, hd: .1, hl: k * .5, hr: k * .5, kl: -.05, kr: -.05, lb: .0 }); }
  steigen(t) {
    const z = this.jahr, d = z - this.klettern; this.klettern += klemm(d, -.028, .028) * (this.still ? 1e9 : 1); if (this.still) this.klettern = z;
    const k = this.klettern, geht = Math.abs(d) > .03, f = Math.sin(k * Math.PI), g = geht ? 1 : .55, hand = .45 + (k - 1) * .285, y = Math.max(.86, hand - .83);
    this.kletterer.pose({ sp: -.12, hd: .15, sl: 2.55 + f * .28 * g, sr: 2.55 - f * .28 * g, el: .55 - f * .3 * g, er: .55 + f * .3 * g, hl: y > .9 ? .95 + f * .4 * g : .1, hr: y > .9 ? .95 - f * .4 * g : .1, kl: y > .9 ? -1.5 - f * .35 * g : -.15, kr: y > .9 ? -1.5 + f * .35 * g : -.15 });
    if (k < 5) { const r = klemm(hand - (y + .4), -.6, .5), w = Math.PI / 2 + Math.asin(klemm(r / .5, -1, 1)); this.kletterer.pose({ ...this.kletterer.p, sl: w, sr: w, el: .12, er: .12 }); }
    this.kletterer.root.position.set(-8.34, y, -1.95);
    const an = Math.abs(this.s - 5) < .7;
    this.sprossen.forEach((m, i) => { const luecke = i === 3 || i === 4, e = !an ? 0 : i < Math.round(k) ? 1 : 0; m.material.color.lerp(new THREE.Color(e ? (luecke ? '#ff4a1c' : '#1450c8') : '#ecd0a2'), .12); });
  }
  draussen(t) {
    const [a, b] = this.wiese, xa = 2.0, za = -17.2, xb = 3.3, zb = -18.6; this._ya ??= this.boden(xa, za); this._yb ??= this.boden(xb, zb);
    // Handstand auf der Wiese
    const D = 7, u = t % D, e = u < 1.2 ? 0 : u < 2.2 ? weich(u - 1.2) : u < 4.8 ? 1 : 1 - weich(u - 4.8), w = Math.sin(t * 3.1) * .03 * e;
    const p = misch(P.hoch, { sl: Math.PI, sr: Math.PI, ab: .08, hl: -.04, hr: -.04 }, e); a.drehpunkt(0, 0); if (e > 0 && e < 1) { p.hl += Math.sin(e * Math.PI) * -.7; p.hr += Math.sin(e * Math.PI) * .5; }
    a.pose({ ...p, rot: -Math.PI * e + w }); a.root.position.set(xa + .5 * e, this._ya + STAND + (.98 - STAND) * e - .16 * Math.sin(e * Math.PI), za); a.root.rotation.y = .5;
    const j = Math.max(0, Math.sin(t * 4.2)); b.pose({ sl: 1.2 + 1.7 * j, sr: 1.2 + 1.7 * j, ab: .5 + .3 * j, lb: .1 + .35 * j }); b.root.position.set(xb, this._yb + (STAND + .3 * j) * .8, zb); b.root.rotation.y = -1.3;
  }
  groesse() { const w = this.canvas.clientWidth, h = this.canvas.clientHeight; if (!w || !h || (w === this._w && h === this._h)) return; this._w = w; this._h = h; this.r.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); }
  kamera() {
    const s = klemm(this.s, 0, 6), i = Math.min(5, Math.floor(s)), u = s - i, e = weich(klemm((u - .14) / .72, 0, 1)), a = KAMERA[i], b = KAMERA[i + 1];
    const pos = a.pos.clone().lerp(b.pos, e), z = a.ziel.clone().lerp(b.ziel, e); pos.y += Math.sin(e * Math.PI) * Math.min(3.4, a.pos.distanceTo(b.pos) * .22);
    const asp = this.cam.aspect, soll = s < .5 ? 1.12 : 1.0, f = asp < soll ? 1 + (soll / asp - 1) * .92 : 1;
    const d = pos.clone().sub(z).multiplyScalar(f), sp = new THREE.Spherical().setFromVector3(d);
    sp.theta += this.dreh.x; sp.phi = klemm(sp.phi + this.dreh.y, .25, 1.52); this.cam.position.setFromSpherical(sp).add(z);
    if (this.intro < 1) { // Einstieg: von der reinen Aufsicht in den Überblick
      const q = this.intro, e2 = weich(klemm((q - .3) / .6, 0, 1)), oben = V(0, 30 * Math.max(1, 1.35 / asp), .01); this.cam.position.lerpVectors(oben, this.cam.position.clone(), e2); z.lerpVectors(V(0, 0, 0), z.clone(), e2);
    }
    this.cam.lookAt(z);
  }
  aufbau() { // Einstieg: Linien zeichnen, dann wächst die Halle aus dem Plan
    const q = this.intro, ph = (a, b) => weich(klemm((q - a) / (b - a), 0, 1)), o = this.o;
    this.feld.forEach((m, i) => { m.userData.p.value = q >= 1 ? 1 : ph(.02 + i * .025, .17 + i * .025); }); this.weg.userData.p.value = q >= 1 ? 1 : ph(.14, .92);
    const y = (g, v) => { g.scale.y = Math.max(.0001, v); g.visible = v > .001; }, el = (v) => v <= 0 ? 0 : v >= 1 ? 1 : 1 + Math.pow(2, -9 * v) * Math.sin((v * 9 - .75) * 2.1) * -.55;
    const bo = ph(.27, .4); o.Boden.position.y = -.25 * (1 - bo); o.Boden.visible = bo > .01; o.Halle.visible = bo > .01; o.Halle.position.y = -.3 * (1 - bo);
    y(o.Waende, ph(.36, .56)); y(o.Glas, ph(.4, .56)); for (const n of ['Tuer_L', 'Tuer_R']) y(o[n], ph(.42, .56));
    const g = (n, a) => y(o[n], el(klemm((q - a) / .16, 0, 1))); g('Matten', .26); g('Kasten', .32); g('Sprungbrett', .36); g('Geraete', .34);
    const rr = ph(.46, .54); this.pendel.visible = rr > .02; this.pendel.scale.setScalar(1); this.pendel.scale.y = Math.max(.01, rr);
    this.sprossen.forEach((m, i) => { m.parent.visible = q > .48 + i * .008; });
    y(o.Gelaende, ph(.5, .74)); y(this.baum, ph(.6, .8)); y(o.Haus, ph(.66, .82)); y(o.Fenster, ph(.66, .82));
    this.figuren.forEach((f, i) => { const v = q >= 1 ? 1 : el(klemm((q - .74 - i * .012) / .12, 0, 1)); f.root.visible = v > .01; f.root.scale.setScalar(f.scale * Math.max(.01, v)); });
  }
  bild(dt = 0) {
    if (!this.fertig) return;
    this.t += dt; this.s += (this.sZiel - this.s) * (this.still ? 1 : 1 - Math.exp(-dt * 5.5)); if (Math.abs(this.s - this.sZiel) < .0008) this.s = this.sZiel;
    const k = 1 - Math.exp(-dt * 7); this.dreh.x += (this.dreh.zx - this.dreh.x) * k; this.dreh.y += (this.dreh.zy - this.dreh.y) * k;
    this.pendelSchritt(Math.min(dt, .05)); this.aufbau(); this.beleben(this.still ? 2.2 : this.t + 1); this.kamera(); this.groesse();
    this.r.render(this.scene, this.cam);
  }
  // Leistung: Auflösung und Schatten senken, wenn es ruckelt
  messen(ms) { const m = this._m ||= { n: 0, s: 0 }; m.n++; m.s += Math.min(ms, 200); if (m.n < 45) return; const d = m.s / m.n; m.n = m.s = 0; if (d > 27 && this.pr > .7) { this.pr = Math.max(.7, this.pr * .78); this.r.setPixelRatio(this.pr); this._w = 0; if (this.pr < 1 && this.sonne.shadow.mapSize.x > 1024) { this.sonne.shadow.mapSize.set(1024, 1024); this.sonne.shadow.map?.dispose(); this.sonne.shadow.map = null; } } }
  aufSchirm(v) { const p = v.clone().project(this.cam); return { x: (p.x + 1) / 2 * this._w, y: (1 - p.y) / 2 * this._h, da: p.z < 1 }; }
}
