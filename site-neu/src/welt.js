// 3D-Welt des Rundgangs: lädt die Blender-Halle, bewegt Kamera und Figuren.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Figur, figurLaden, P, STAND, misch, weich, folge, wert, lauf, armZug, greif, klemm, feder } from './figur.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
// Kamera je Station: Standort, Blickpunkt, Anker der Beschriftung. v = Blick je Umschalter
export const KAMERA = [
  { pos: V(11, 24, 33), ziel: V(0, 2.6, -7.2) },
  { pos: V(-1.9, 2.7, 9.2), ziel: V(-5, .62, 2.9), anker: V(-5.6, .12, 3.85) },
  { pos: V(3.9, 2.9, 11.8), ziel: V(2.9, 1.15, 3.1), anker: V(2.1, .2, 3.45) },
  { v: [{ pos: V(11.6, 2.9, .9), ziel: V(6.4, 1.4, -2.0), anker: V(6.6, 2.32, -3.1) }, { pos: V(10.2, 2.0, 6.7), ziel: V(7.7, .95, 1), anker: V(8.45, .22, 1.42) }, { pos: V(11.4, 2.5, 3.6), ziel: V(6.5, .95, -.4), anker: V(7.9, .33, -.22) }] },
  { pos: V(6.2, 3.5, 3.4), ziel: V(1, 2.65, -2), anker: V(.75, 4.5, -2) },
  { pos: V(-2.9, 2.6, .9), ziel: V(-8.8, 2.05, -1.95), anker: V(-8.75, .45, -.62) },
  { v: [{ pos: V(5.4, 13.2, -5.6), ziel: V(-.4, 9.5, -19.2), anker: V(-4.6, 9.15, -17.5) }, { pos: V(6.9, 11.6, -11.4), ziel: V(1.2, 9.35, -19.5), anker: V(3.35, 8.42, -18.5) }] },
];
for (const k of KAMERA) if (k.v) Object.assign(k, k.v[0]);
export const MARKER = [null, V(-5, 1.5, 2.9), V(3.4, 1.9, 3.1), V(6.7, 2.7, -1.2), V(1, 3.7, -2), V(-8.7, 3.6, -1.95), V(-2.5, 12.7, -19)];
const MATTE = .1;

export class Welt {
  constructor(canvas, { still = false } = {}) {
    this.canvas = canvas; this.still = still; this.s = 0; this.sZiel = 0; this.t = 0; this.aktiv = true;
    this.dreh = { x: 0, y: 0, zx: 0, zy: 0 };
    this.wahl = { matte: 0, kasten: 0, zirkel: 0, heim: 0 }; this.brettA = 1; this.jahr = 12; this.klettern = 12; this.abend = 0; this.blick = KAMERA.map(k => ({ pos: k.pos.clone(), ziel: k.ziel.clone() }));
    this.ring = { w: .32, v: 0 }; this.intro = 1; this.einstieg = null;
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 1.02;
    this.pr = Math.min(devicePixelRatio || 1, 2); r.setPixelRatio(this.pr);
    const s = this.scene = new THREE.Scene();
    const pm = new THREE.PMREMGenerator(r); s.environment = pm.fromScene(new RoomEnvironment(), .04).texture; s.environmentIntensity = .42; pm.dispose();
    this.himmel = new THREE.HemisphereLight('#eaf3ff', '#c79a68', .95); s.add(this.himmel);
    const l = this.sonne = new THREE.DirectionalLight('#fff1dc', 2.5); l.position.set(12, 25, 17); l.target.position.set(0, 2, -7); l.castShadow = true;
    l.shadow.mapSize.set(2048, 2048); Object.assign(l.shadow.camera, { left: -19, right: 19, top: 20, bottom: -18, near: 2, far: 62 }); l.shadow.bias = -.0006; l.shadow.normalBias = .035; l.shadow.radius = 4.5;
    // Gegenlicht hebt die Figuren vom Hintergrund ab
    this.kante = new THREE.DirectionalLight('#bcd8ff', .7); this.kante.position.set(-14, 12, -16); s.add(this.kante);
    this.lampe = new THREE.PointLight('#ffb765', 0, 9, 1.6); this.lampe.position.set(2.9, 10.6, -19.2); s.add(this.lampe);
    s.add(l, l.target);
    this.cam = new THREE.PerspectiveCamera(32, 1, .2, 140);
    this.o = {}; this.figuren = []; this.hoch = [];
  }
  async laden(url, fortschritt) {
    const a = await fetch(url); if (!a.ok) throw new Error('Modell ' + a.status);
    const ges = +a.headers.get('content-length') || 0, teile = []; let n = 0; const rd = a.body.getReader();
    for (;;) { const { done, value } = await rd.read(); if (done) break; teile.push(value); n += value.length; fortschritt?.(Math.min(1, n / Math.max(ges, 1950000))); }
    const buf = await new Blob(teile).arrayBuffer(), lader = new GLTFLoader();
    const [g] = await Promise.all([lader.parseAsync(buf, ''), figurLaden(lader, url.replace('welt.glb', 'figur.glb'))]);
    const obj = {}; g.scene.updateMatrixWorld(true); g.scene.traverse(o => { if (o.isMesh) obj[o.name] = o; });
    const matte = (r, m = 0) => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: r, metalness: m });
    const stoff = { Boden: matte(.48), Geraete: matte(.45), Glas: new THREE.MeshStandardMaterial({ color: '#cfe6fb', roughness: .1, transparent: true, opacity: .45 }), Fenster: new THREE.MeshStandardMaterial({ color: '#ffe3a6', emissive: '#ffb44a', emissiveIntensity: .3 }), Lichter: new THREE.MeshStandardMaterial({ color: '#fff0cf', emissive: '#ffb347', emissiveIntensity: .25 }) }, rest = matte(.82);
    this.stoff = stoff; this.w = new THREE.Group(); this.scene.add(this.w);
    for (const n in obj) {
      const m = obj[n]; if (['Baum', 'Laub', 'Stein'].includes(n)) continue;
      m.material = stoff[n] || rest; m.castShadow = !['Boden', 'Glas', 'Gelaende', 'Lichter'].includes(n); m.receiveShadow = true;
      const p = new THREE.Group(); p.name = n; p.attach(m); this.w.add(p); this.o[n] = p;   // Weltkoordinaten bleiben erhalten
    }
    // Ringe: Drehpunkt am Querbalken
    this.pendel = new THREE.Group(); this.pendel.position.set(1, 5.85, -2); this.w.add(this.pendel);
    for (const n of ['Ring_L', 'Ring_R']) { this.o[n].position.set(-1, -5.85, 2); this.pendel.add(this.o[n]); }
    for (let i = 1; i <= 12; i++) { const m = this.o['Sprosse_' + String(i).padStart(2, '0')].children[0]; m.material = new THREE.MeshStandardMaterial({ color: '#ecd0a2', roughness: .6 }); (this.sprossen ||= []).push(m); }
    const br = this.brettchen = new THREE.Group(); br.position.set(8, .19, 1.3); this.w.add(br); this.o.Brett.position.set(-8, -.19, -1.3); br.add(this.o.Brett);
    const strahl = new THREE.Raycaster(), gel = this.o.Gelaende.children[0];
    this.boden = (x, z) => { strahl.set(V(x, 30, z), V(0, -1, 0)); const h = strahl.intersectObject(gel)[0]; return h ? h.point.y : 0; };
    this.baeume(obj, rest); this.linien(); this.leute(); this.fertig = true; this.groesse();
  }
  baeume(obj, stoff) {
    let k = 11; const zf = () => (k = (k * 16807) % 2147483647) / 2147483647, pl = [], frei = (x, z, ab, haus = 1) => Math.abs(x - this.wegX(z)) >= ab && Math.hypot((x + 1) / (7.4 * haus), (z + 19.0) / (4.2 * haus)) >= 1 && !(z < -11 && z > -18.6 && x > -5.4 && x < 5.2) && Math.hypot(x / 13.2, (z + 8.7) / 17.6) <= .965;
    for (let i = 0; i < 1100 && pl.length < 96; i++) { const x = -12 + 24 * zf(), z = -8.4 - 17 * zf(), g = .75 + zf() * .75, d = zf() * 6; if (!frei(x, z, 1.45) || pl.some(q => Math.hypot(q[0] - x, q[1] - z) < 1.12)) continue; pl.push([x, z, g, d]); }
    const laub = pl.filter((p, i) => p[1] > -13.5 && i % 5 < 3 || i % 11 === 0), nadel = pl.filter(p => !laub.includes(p)), steine = [];
    for (let i = 0; i < 300 && steine.length < 26; i++) { const x = -12 + 24 * zf(), z = -7.2 - 16 * zf(); if (Math.hypot(x / 13.2, (z + 8.7) / 17.6) < .95 && Math.abs(x - this.wegX(z)) > .5 && Math.abs(x - this.wegX(z)) < 3 && z > -15.2 && !pl.some(q => Math.hypot(q[0] - x, q[1] - z) < .7)) steine.push([x, z, .4 + zf() * .8, zf() * 6]); }
    const M = new THREE.Matrix4(), Q = new THREE.Quaternion(); this.baum = new THREE.Group(); this.w.add(this.baum);
    for (const [m, liste, hoch] of [[obj.Baum, nadel, 1.1], [obj.Laub, laub, 1], [obj.Stein, steine, .9]]) {
      const g = m.geometry.clone(), a = g.attributes.position, v = new Float32Array(a.count * 3), q = V(); for (let i = 0; i < a.count; i++) q.fromBufferAttribute(a, i).applyMatrix4(m.matrixWorld).toArray(v, i * 3); g.setAttribute('position', new THREE.BufferAttribute(v, 3));
      const im = new THREE.InstancedMesh(g, stoff, liste.length), ton = new THREE.Color();
      liste.forEach((p, i) => { Q.setFromAxisAngle(V(0, 1, 0), p[3]); M.compose(V(p[0], this.boden(p[0], p[1]), p[1]), Q, V(p[2], p[2] * hoch, p[2])); im.setMatrixAt(i, M); const h = .9 + .2 * ((i * 37 % 11) / 11); im.setColorAt(i, ton.setRGB(h, h * 1.01, h * .97)); });
      im.castShadow = im.receiveShadow = true; im.frustumCulled = false; this.baum.add(im);
    }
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
    // Flugbahn am Kasten: Punkte entlang der echten Hüftbewegung, der hellste wandert mit
    this.bahn = [true, false].map((mit) => {
      const im = new THREE.InstancedMesh(new THREE.SphereGeometry(.026, 12, 10), new THREE.MeshBasicMaterial({ color: '#ff4a1c' }), 26); im.frustumCulled = false; im.visible = false; this.w.add(im); im.userData = { mit, an: 0 }; return im;
    });
  }
  flug(u, mit) { // Hüfte zwischen Absprung und Landung
    return mit ? { x: wert([[0, 2.35], [.3, 2.96], [.52, 3.42], [.74, 4.06], [1, 5.15]], u), y: wert([[0, 1.0], [.3, 1.58], [.5, 1.74], [.72, 1.62], [1, 1.06]], u) }
      : { x: wert([[0, 2.5], [.3, 3.3], [.36, 3.38], [.62, 3.42], [.8, 4.0], [1, 4.85]], u), y: wert([[0, .84], [.2, 1.66], [.34, 1.5], [.42, 1.5], [.6, 1.93], [.76, 2.1], [1, 1.06]], u) };
  }
  leute() {
    const f = (o, t = 0) => { const x = new Figur(o); x.t = t; this.w.add(x.root); this.figuren.push(x); return x; };
    this.kinder = [f({ trikot: 'gelb', akzent: 'weiss', scale: .76, haar: 'zopf', z: 1 }), f({ trikot: 'rot', scale: .72, haut: 1, haar: 'kurz' }, 3.4)]; this.kinder.forEach((k, i) => { k.hin = true; k.z = 2.5 + i * .82; });
    this.springer = f({ trikot: 'rot', scale: .95, haar: 'zopf' }); this.springer.w = 0;
    this.ringer = f({ trikot: 'weiss', akzent: 'rot', haar: 'dutt', lang: true }); this.pendel.add(this.ringer.root); this.ringer.root.rotation.y = -Math.PI / 2; this.ringer.root.position.set(0, -5.85 + 1.965, 0);
    this.zirkel = [f({ trikot: 'blau', haut: 1, haar: 'kurz' }), f({ trikot: 'himmel', akzent: 'tief', haar: 'dutt', lang: true }), f({ trikot: 'gelb', akzent: 'tief', haar: 'zopf', haut: 2 })];
    this.kletterer = f({ trikot: 'rot', haar: 'zopf' }); this.kletterer.root.rotation.y = Math.PI;
    this.wiese = [f({ trikot: 'blau', haar: 'dutt' }), f({ trikot: 'gelb', haar: 'kurz', scale: .8, haut: 1 }, 1)];
    this.runde4 = [f({ trikot: 'weiss', akzent: 'blau', haar: 'dutt', haut: 2, lang: true }), f({ trikot: 'rot', haar: 'kurz', lang: true }, 2)];
    for (const x of this.runde4.concat(this.wiese)) x.boden = 1;
  }
  setze(f, p, x, y, z, ry) { f.pose(p); f.root.position.set(x, y, z); f.root.rotation.y = ry; }
  // Von der jetzigen Haltung aus zu Fuß an einen neuen Platz gehen. Danach beginnt dort die neue Übung
  gehZu(f, punkte, ry, danach, tempo = 2.1) {
    const o = f.root.position, w = (a) => Math.atan2(Math.sin(a), Math.cos(a)), p = { ...f.p }; p.rot = w(p.rot); p.rx = w(p.rx || 0); for (const k of ['sl', 'sr']) p[k] = w(p[k]);
    const c = new THREE.CatmullRomCurve3([o.clone(), ...punkte], false, 'centripetal'), l = c.getLength(); f.geh = { p, c, l, t: 0, d: Math.max(.55, l / tempo + .35), ry, von: w(f.root.rotation.y), y: o.y, danach };
  }
  geht(f, dt, boden, hoehe) { // true, solange die Figur unterwegs ist
    const g = f.geh; if (!g) return false; g.t += dt; const q = klemm(g.t / g.d, 0, 1), e = q * q * (3 - 2 * q), P0 = g.c.getPointAt(e), T = g.c.getTangentAt(klemm(e, .001, .999)), kr = klemm(Math.min(q * 5, (1 - q) * 5), 0, 1) * klemm(g.l * 1.4, 0, 1);
    const naechst = (a, b) => b + Math.PI * 2 * Math.round((a - b) / (Math.PI * 2)), geradeaus = g.l > .25 ? naechst(g.von, Math.atan2(-T.z, T.x)) : g.von, ziel = naechst(geradeaus, g.ry), l = lauf(e * g.l * .92 / f.scale, kr * .72);
    const ry = g.von + (geradeaus - g.von) * weich(q * 4) + (ziel - geradeaus) * weich((q - .74) / .26), an = weich(q * 4), y = boden(P0.x, P0.z) + (hoehe ?? STAND) * f.scale + l.hub;
    this.setze(f, misch(g.p, misch(P.stand, l, kr), an), P0.x, g.y + (y - g.y) * an, P0.z, ry); if (q >= 1) { f.geh = null; f.root.rotation.y = g.ry; g.danach?.(); } return true;
  }
  // Hände auf einen festen Punkt setzen (Boden, Kasten): zx, zy relativ zur Hüfte in Körpermaßen
  stuetz(p, zx, zy, k = 1, knick = 1) {
    const a = p.rot || 0, b = a + (p.sp || 0), sx = -Math.sin(a) * .1 - Math.sin(b) * .31, sy = Math.cos(a) * .1 + Math.cos(b) * .31, g = greif(zx - sx, zy - sy, .27, .265, knick), d = (v, soll) => { let w = v - b; while (w - soll > Math.PI) w -= 2 * Math.PI; while (soll - w > Math.PI) w += 2 * Math.PI; return w; };
    const q = { ...p }; for (const s of ['l', 'r']) { const soll = p['s' + s] || 0; q['s' + s] = soll + (d(g.s, soll) - soll) * k; q['e' + s] = (p['e' + s] || 0) + (g.e - (p['e' + s] || 0)) * k; } return q;
  }
  handstand(e, w = 0) { // e 0 = Stand, 1 = Handstand. Hüfte relativ zum Griffpunkt der Hände
    const k = [[0, { ...P.hoch, x: -.78, y: STAND }], [.2, { ...P.hoch, sl: 2.75, sr: 2.75, sp: -.25, rot: -.12, hl: .5, hr: -.25, kl: -.35, x: -.7, y: .82 }], [.46, { rot: -.85, sp: -.95, hd: .35, sl: 2.5, sr: 2.5, ab: .06, hl: .95, kl: -.32, hr: -.62, x: -.5, y: .8 }], [.74, { rot: -2.35, sp: -.35, hd: .5, sl: 2.8, sr: 2.8, ab: .05, hl: .35, kl: -.5, hr: -.55, x: -.17, y: .93, fu: .7 }], [1, { rot: -Math.PI, sp: 0, hd: .45, sl: 3.1, sr: 3.1, ab: .05, hl: 0, hr: 0, lb: .02, x: 0, y: .945, fu: 1 }]];
    const p = folge(k, e), x = wert(k.map(a => [a[0], a[1].x]), e), y = wert(k.map(a => [a[0], a[1].y]), e); p.rot += w; p.hl -= w * 1.6; p.hr -= w * 1.6; return { p: this.stuetz(p, -x, -y + .01, weich((e - .26) / .2)), x: x + w * .5, y };
  }
  waehle(id, k) { // Umschalter an den Stationen
    if (this.wahl[id] === k) return; this.wahl[id] = k;
    if (id === 'matte') this.kinder.forEach((f, i) => { f.hin = f.root.position.x < -5; this.gehZu(f, [V(f.hin ? -6.7 : -3.3, 0, f.z)], this.startRy(f), () => { f.t = -i * .5; }); });
    if (id === 'heim') this.wiese.forEach((f, i) => { const h = this.boden;
      if (k) { const zi = i ? V(2.95, 0, -20.32) : V(1.95, 0, -18.36); this.gehZu(f, i ? [V(4.0, 0, -18.2), V(4.05, 0, -19.9), V(3.5, 0, -20.45), zi] : [V(1.95, 0, -17.7), zi], i ? -Math.PI / 2 : Math.PI / 2, () => { f.sitzt = 1; f.t = 0; }, 1.75); }
      else { f.sitzt = 0; const ort = this.wiesePlatz[i]; this.gehZu(f, i ? [V(3.5, 0, -20.45), V(4.05, 0, -19.9), V(4.0, 0, -18.2), ort] : [V(1.95, 0, -17.9), ort], i ? -1.3 : .5, () => { f.t = 0; }, 1.75); } void h; });
  }
  startRy(f) { return this.wahl.matte === 1 ? -Math.PI / 2 : f.hin ? 0 : Math.PI; }
  beleben(dt) {
    const nah = (i) => this.s < .7 || Math.abs(this.s - i) < (i === 2 ? .72 : 1.05), alle = (l, i) => { const v = nah(i); for (const f of l) f.weg = !v; return v; };
    if (alle(this.kinder, 1)) this.kinder.forEach(k => this.kind(k, dt));
    if (alle([this.springer], 2)) this.sprung(dt);
    if (alle(this.zirkel, 3)) this.runde(this.t);
    if (alle([this.ringer], 4)) this.schwung();
    if (alle([this.kletterer], 5)) this.steigen(dt);
    if (alle(this.wiese.concat(this.runde4), 6)) this.draussen(dt);
    for (const f of this.figuren) if (!f.weg) f.nach(Math.min(dt, .05));
  }
  kind(k, dt) {
    const sc = k.scale, b = MATTE, z = k.z, x0 = -6.7, x1 = -3.3; if (this.geht(k, dt, () => b)) return; k.t += dt; const u = Math.max(0, k.t), X = (x) => k.hin ? x : x0 + x1 - x, w = this.wahl.matte, ry0 = k.hin ? 0 : Math.PI; let D;
    if (w === 0) { // Rolle vorwärts
      D = 6.6; const wende = weich((u - 5.3) / 1), roll = weich((u - 1.55) / 1.55), rot = -2 * Math.PI * roll, x = x0 + wert([[.7, 0], [1.5, .28], [2.3, 1.35], [3.1, 2.42], [3.9, 2.52], [5.2, 3.4]], u);
      let p = folge([[.1, P.stand], [.75, P.hoch], [1.45, { ...P.hocke, sl: 1.35, sr: 1.35 }], [1.9, P.roll], [2.75, P.roll], [3.15, { ...P.hocke, sl: 1.7, sr: 1.7 }], [3.85, P.hoch], [4.4, P.hoch], [5.2, P.stand]], u); const y = wert([[.75, STAND], [1.5, .36], [2.1, .27], [2.7, .27], [3.15, .36], [3.85, STAND]], u); let hub = 0;
      if (u > 4 && u < 5.3) { const l = lauf((x - x0) * 1.25, .5), a = Math.sin((u - 4) / 1.3 * Math.PI); p = misch(p, l, a * .85); hub = l.hub * a; }
      k.drehpunkt(.13, .1); this.setze(k, { ...p, rot }, X(x), b + (y + hub) * sc, z, ry0 + wende * Math.PI);
    } else if (w === 1) { // Rad: Hand, Hand, Fuß, Fuß auf einer Linie
      D = 4.4; const e = wert([[.95, 0], [1.6, .22], [2.05, .5], [2.5, .78], [3.15, 1]], u), r = k.hin ? -1 : 1, x = x0 + wert([[.5, 0], [1.0, .22], [2.05, 1.7], [3.1, 3.15], [3.7, 3.4]], u), s = Math.sin(e * Math.PI), auf = k.hin ? 'l' : 'r', ab = k.hin ? 'r' : 'l';
      const p = folge([[.05, P.stand], [.7, { ...P.hoch, ab: .35 }], [3.2, { ...P.hoch, ab: .35 }], [4.1, P.stand]], u); p.lb = .05 + .8 * s; p['k' + auf] = -.25 * Math.sin(klemm(e * 4, 0, 1) * Math.PI); p['k' + ab] = -.25 * Math.sin(klemm(e * 4 - 3, 0, 1) * Math.PI); p.ab = (p.ab || .1) + .12 * s; p.fu = s;
      k.drehpunkt(0, 0); this.setze(k, { ...p, rx: r * 2 * Math.PI * e }, X(x), b + sc * wert([[0, STAND], [.14, .8], [.25, .79], [.5, .9], [.75, .79], [.86, .8], [1, STAND]], e), z, -Math.PI / 2);
    } else { // Handstand
      D = 6.4; const e = wert([[.6, 0], [2.0, 1], [4.0, 1], [5.3, 0]], u), h = this.handstand(e, Math.sin(u * 4.2) * .035 * weich((e - .9) * 10)), arme = weich(u / .6) - weich((u - 5.3) / .7), p = arme < 1 && e < .01 ? misch(P.stand, h.p, arme) : h.p;
      k.drehpunkt(0, 0); this.setze(k, p, X(x0 + 1.25 + h.x * sc), b + h.y * sc, z, ry0);
      if (k.t >= D) { k.t = 0; return; }
      return;
    }
    if (k.t >= D) { k.t -= D; k.hin = !k.hin; }
  }
  sprung(dt) {
    const f = this.springer, will = this.wahl.kasten, D = 9.3; f.sp ??= 0; f.drehpunkt(0, 0);
    const mit = f.sp !== 2, T1 = 1.75, T2 = mit ? 2.85 : 3.75, T3 = T2 + 1.15, sc = f.scale;
    if (will !== f.sp && (f.t > T3 + 1 || f.t < T1 * .5)) f.sp = will; else if (will !== f.sp && f.t > T2 + .5) dt *= 1.9;   // neue Wahl gilt ab dem nächsten Anlauf, der Rückweg geht dann schneller
    f.t += dt; if (f.t >= D) f.t -= D; const u = f.t, ab = mit ? 2.35 : 2.5; let x, y = STAND * sc, z = 3.1, ry = 0, p;
    if (u < T1) { const q = u / T1; x = -1.6 + (ab + 1.6) * (q * q * .45 + q * .55); const l = lauf(x * 1.05, weich(u * 2.5)), a = weich((u - T1 + .28) / .28); p = misch(l, { sp: -.12, sl: mit ? 1.2 : 1.2, sr: 1.2, el: .4, er: .4, hl: .55, hr: .55, kl: -.95, kr: -.95, fl: .3, fr: .3 }, a); y += l.hub * (1 - a) - .08 * a + (mit ? .17 * weich((x - 1.75) / .55) : 0); }
    else if (u < T2) {
      const q = (u - T1) / (T2 - T1), h = this.flug(q, mit); x = h.x; y = h.y; const an = { sp: -.12, sl: 1.2, sr: 1.2, el: .4, er: .4, hl: .55, hr: .55, kl: -.95, kr: -.95 }, lande = { sp: -.35, hd: .15, sl: 1.5, sr: 1.5, hl: .55, hr: .55, kl: -.5, kr: -.5, ab: .35, fl: .1, fr: .1 };
      if (f.sp === 0) p = folge([[0, an], [.12, { sp: -.35, sl: 2.3, sr: 2.3, hl: -.25, hr: -.25, kl: -.1, kr: -.1, fu: 1 }], [.3, { sp: -1.05, hd: .7, sl: 1.5, sr: 1.5, hl: .9, hr: .9, kl: -1.3, kr: -1.3, fu: 1 }], [.5, { sp: -.95, hd: .6, sl: .7, sr: .7, hl: 2.05, hr: 2.05, kl: -2.3, kr: -2.3, fu: 1 }], [.72, { sp: -.1, hd: .1, sl: 1.9, sr: 1.9, hl: .8, hr: .8, kl: -.8, kr: -.8, ab: .35, fu: .8 }], [1, lande]], q);
      else if (f.sp === 1) p = folge([[0, an], [.12, { sp: -.35, sl: 2.3, sr: 2.3, hl: -.25, hr: -.25, kl: -.1, kr: -.1, fu: 1 }], [.3, { sp: -1.0, hd: .7, sl: 1.5, sr: 1.5, hl: .55, hr: .55, kl: -.05, kr: -.05, lb: .55, fu: 1 }], [.5, { sp: -.75, hd: .45, sl: .8, sr: .8, hl: 1.25, hr: 1.25, kl: 0, kr: 0, lb: 1.0, fu: 1 }], [.72, { sp: -.05, hd: .1, sl: 2.1, sr: 2.1, hl: .45, hr: .45, kl: -.1, kr: -.1, lb: .4, ab: .4, fu: 1 }], [1, lande]], q);
      else p = folge([[0, an], [.14, { sp: -.3, sl: 2, sr: 2, hl: .2, hr: .2, kl: -.4, kr: -.4, fu: 1 }], [.3, P.hocke], [.4, P.hocke], [.6, { ...P.stand, ab: .3 }], [.78, { sl: 2.4, sr: 2.4, ab: .4, hl: .25, hr: .25, kl: -.3, kr: -.3, fu: 1 }], [1, lande]], q);
      if (mit) { const g = weich((q - .18) / .1) * (1 - weich((q - .5) / .1)); if (g > 0) p = this.stuetz(p, (3.36 - x) / sc, (1.1 - y) / sc, g); }
    } else if (u < T3) { const q = u - T2; x = this.flug(1, mit).x; p = folge([[0, { sp: -.35, hd: .15, sl: 1.5, sr: 1.5, hl: .55, hr: .55, kl: -.5, kr: -.5, ab: .35, fl: .1, fr: .1 }], [.2, { sp: -.6, hd: .3, sl: 1.35, sr: 1.35, hl: 1.2, hr: 1.2, kl: -1.45, kr: -1.45, ab: .3, fl: .25, fr: .25 }], [.68, P.hoch], [.95, P.hoch], [1.15, P.stand]], q); y = .24 + wert([[0, .825], [.2, .6], [.68, .82], [1.15, .82]], q); }
    else { // Rückweg im Bogen, vorne an der Matte vorbei
      const x0 = this.flug(1, mit).x; f.bogen ||= {}; const c = f.bogen[f.sp === 2 ? 1 : 0] ||= new THREE.CatmullRomCurve3([V(x0, 0, 3.1), V(x0 + .75, 0, 3.5), V(x0 + .2, 0, 4.5), V(3.2, 0, 4.72), V(0, 0, 4.72), V(-2.2, 0, 4.45), V(-2.55, 0, 3.55), V(-1.6, 0, 3.1)], false, 'centripetal'); f.laenge ||= c.getLength();
      const q = (u - T3) / (D - T3), e = q < .12 ? q * q / .24 : q > .88 ? .88 - (1 - q) ** 2 / .24 : q - .06, w = klemm(e / .88, 0, 1), o = c.getPointAt(w), T = c.getTangentAt(klemm(w, .001, .999)), kr = klemm(Math.min(q * 7, (1 - q) * 7), 0, 1), l = lauf(w * f.laenge * .92, kr * .85); x = o.x; z = o.z; p = misch(P.stand, l, kr); y += l.hub + .24 * (1 - weich((z - 3.9) / .4)) * (x > 4.2 ? 1 : 0); ry = Math.atan2(-T.z, T.x) * weich(q * 9) * (1 - 0); if (q > .8 && ry > 1) ry -= 0; if (q > .9) ry *= 1 - weich((q - .9) / .1);
    }
    this.setze(f, p, x, y, z, ry);
    feder(this, 'brettA', will === 2 ? 0 : 1, this.still ? 9 : dt, .5); const s = this.o.Sprungbrett; s.position.z = (1 - this.brettA) * 1.7; s.position.x = (1 - this.brettA) * -.4; s.position.y = Math.sin(this.brettA * Math.PI) * .12;
    const zeig = Math.abs(this.s - 2) < .55, M = this._m4 ||= new THREE.Matrix4(); for (const b of this.bahn) { const d = b.userData; feder(d, 'an', zeig && d.mit === (will !== 2) ? 1 : 0, this.still ? 9 : dt, .45); b.visible = d.an > .01; if (!b.visible) continue; const wo = f.sp === 2 === !d.mit ? klemm((u - T1) / (T2 - T1), -.2, 1.2) : -9; for (let i = 0; i < 26; i++) { const v = i / 25, h = this.flug(v, d.mit), g = klemm(d.an * 1.8 - v * .8, 0, 1) * (1 + 1.1 * Math.exp(-(((v - wo) * 9) ** 2))); b.setMatrixAt(i, M.makeScale(g, g, g).setPosition(h.x, h.y, 3.1)); } b.instanceMatrix.needsUpdate = true; }
  }
  runde(t) {
    const [a, b, c] = this.zirkel;
    // Klettern: Klimmzug am Reck, oben kurz halten, langsam ablassen
    const v = (t * .33) % 1, zug = wert([[0, 0], [.08, 0], [.42, 1], [.52, 1], [.94, 0], [1, 0]], v), d = .525 - .34 * zug, h = armZug(d), nachzug = Math.sin(v * Math.PI * 2 - .9);
    a.drehpunkt(0, 0); this.setze(a, { sl: h.s, sr: h.s, el: h.e, er: h.e, ab: .1, hl: .16 + .1 * nachzug, hr: .08 + .08 * nachzug, kl: -.45 - .12 * nachzug, kr: -.6 - .12 * nachzug, sp: -.05 * zug, hd: .16 * zug, fu: .8 }, 6.56, 2.325 - d - .41, -2.2, 0);
    // Snowboard: auf dem Brett über der Rolle im Gleichgewicht bleiben
    const w = Math.sin(t * 1.5) * .8 + Math.sin(t * 2.47 + 1) * .3, xb = w * .16, tief = .5 + .12 * Math.sin(t * 1.9), n = -w * .1; this.o.Rolle.position.x = xb * .5; const br = this.brettchen; br.position.set(8 + xb, .19 + Math.abs(n) * .02, 1.3); br.rotation.z = n;
    const lb = .42; b.drehpunkt(0, 0); this.setze(b, { sp: -.42 - .1 * tief, hd: .32, hl: .55 + .5 * tief, hr: .55 + .5 * tief, kl: -1.0 - .6 * tief, kr: -1.0 - .6 * tief, fl: .42, fr: .42, lb, sl: .5 + .1 * w, sr: .5 - .1 * w, ab: 1.05 + .16 * w, el: .35, er: .35, rx: n * .8 }, 8 + xb * .7, .235 + .665 - .1 * tief, 1.24, -Math.PI / 2);
    // Ski: seitliche Sprünge über die Langbank, Arme schwingen nach
    const q = t * .98, k = Math.floor(q), u = q - k, r = k % 2 ? 1 : -1, luft = klemm((u - .3) / .48, 0, 1), hh = 4 * luft * (1 - luft), ti = wert([[0, .55], [.22, 1], [.34, 0], [.72, 0], [.86, .8], [1, .55]], u), seit = r * (1 - 2 * (luft * luft * (3 - 2 * luft)));
    c.drehpunkt(0, 0); this.setze(c, { sp: -.4 - .28 * ti, hd: .32, hl: .62 + .55 * ti + .75 * hh, hr: .62 + .55 * ti + .75 * hh, kl: -1.05 - .68 * ti - .85 * hh, kr: -1.05 - .68 * ti - .85 * hh, fl: .4 + .12 * ti - 1.0 * hh, fr: .4 + .12 * ti - 1.0 * hh, sl: .75 - .9 * ti + 1.0 * hh, sr: .75 - .9 * ti + 1.0 * hh, el: 1.0, er: 1.0, ab: .32, lb: .02, rx: -seit * .16 * (1 - hh) }, 6.3, .735 - .15 * ti + .6 * hh, -.35 + seit * .56, 0);
  }
  schwungHolen() { // Impuls wirkt nur nahe am tiefsten Punkt voll
    const r = this.ring, gut = Math.abs(r.w) < .24 || Math.abs(r.w) < Math.abs(r.max || .3) * .3; const dir = Math.sign(r.v) || 1;
    r.v += dir * (gut ? .24 : -.1); return gut;
  }
  pendelSchritt(dt) { const r = this.ring; const n = Math.max(1, Math.ceil(dt / .008)), d = dt / n; for (let i = 0; i < n; i++) { const vv = r.v; r.v += (-9.81 / 3 * Math.sin(r.w) - .035 * r.v) * d; r.w += r.v * d; if (vv * r.v < 0) r.max = Math.abs(r.w); } const g = .95; if (Math.abs(r.w) > g) { r.w = Math.sign(r.w) * g; r.v = 0; } if ((r.max || .3) < .12 && Math.abs(r.w) < .1) r.v += Math.sign(r.v || 1) * .01; }
  schwung() { const r = this.ring, f = this.ringer, k = klemm(-r.w * 1.0 + r.v * .3, -.65, .85), n = this.nachK = (this.nachK || 0) + (k - (this.nachK || 0)) * .12; this.pendel.rotation.x = r.w; f.drehpunkt(0, 0); f.pose({ sl: Math.PI - .02 - k * .1, sr: Math.PI - .02 - k * .1, ab: .15, el: .03, er: .03, sp: -k * .16, hd: .12 + n * .1, hl: k * .4 + n * .28, hr: k * .4 + n * .28, kl: -.06 - Math.max(0, n) * .22, kr: -.06 - Math.max(0, n) * .22, lb: .01, fu: 1 }); }
  steigen(dt) { // Hände und Füße greifen abwechselnd auf echte Sprossen
    if (this.still) this.klettern = this.jahr; else feder(this, 'klettern', this.jahr, dt, .45, 2.6);
    const k = this.klettern, f = this.kletterer, spr = (i) => .45 + (i - 1) * .285, hand = spr(k), hip = Math.max(klemm(hand + .12, .52, STAND), hand - .8), X = -8.335, vor = .455;
    const tritt = (v, versatz) => { const a = (v - versatz) / 2, n = Math.floor(a); return versatz + 2 * (n + weich((a - n - .5) * 2)); }, heb = (v, versatz) => { const a = (v - versatz) / 2, q = (a - Math.floor(a) - .5) * 2; return q > 0 ? Math.sin(q * Math.PI) : 0; };
    const p = { sp: -.08, hd: .22, ab: .06, lb: .06 }; const sx = Math.sin(.08) * .31, sy = .1 + .31;
    for (const [s, o] of [['l', 0], ['r', 1]]) {
      const hy = spr(Math.max(1, tritt(k, o))), g = greif(vor - sx - heb(k, o) * .09, hy - hip - sy, .27, .265); p['s' + s] = g.s - p.sp; p['e' + s] = g.e;
      const auf = weich((hip - STAND - .02) / .16), fy = spr(Math.max(1, tritt(k, 1 - o) - 4.0 + (o ? 0 : .0))) + .075, y = (.068) * (1 - auf) + Math.max(.068, fy) * auf, b = greif(.02 + (vor - .13) * auf - heb(k, 1 - o) * .1 * auf, y - hip + .03, .4, .392, -1); p['h' + s] = b.s; p['k' + s] = b.e; p['f' + s] = -(b.s + b.e) - .1 * auf;
    }
    f.drehpunkt(0, 0); this.setze(f, p, X, hip, -1.95, Math.PI);
    const an = Math.abs(this.s - 5) < .7; this.farbe ||= ['#ff4a1c', '#1450c8', '#ecd0a2'].map(c => new THREE.Color(c));
    this.sprossen.forEach((m, i) => { const luecke = i === 3 || i === 4, e = an && i < Math.round(k); m.material.color.lerp(this.farbe[e ? (luecke ? 0 : 1) : 2], this.still ? 1 : 1 - Math.exp(-dt * 8)); });
  }
  sitzen(f, x, z, ry, t, trinkt) { // am Tisch: reden, zuhören, trinken
    const y = this.boden(x, z), s = f.scale, tr = trinkt ? wert([[0, 0], [2.6, 0], [3.3, 1], [4.2, 1], [4.9, 0], [7, 0]], t % 7) : 0, r = Math.sin(t * 1.3) * .5 + Math.sin(t * 2.1 + 1) * .3; let p = { sp: -.12 + .05 * r + .12 * tr, hd: .05 - .06 * r - .14 * tr, hl: 1.5, hr: 1.42, kl: -1.5, kr: -1.42, fl: .02, fr: .02, lb: .07, sl: .75, sr: .75, el: .9, er: .9, ab: .12 };
    const a = this.stuetz(p, .43, .27 / s - .0, 1); p.sl = a.sl; p.el = a.el; const b = this.stuetz(p, .43 - .27 * tr, (.27 + .36 * tr) / s, 1); p.sr = b.sr + (trinkt ? 0 : .12 * Math.max(0, r)); p.er = b.er + (trinkt ? 0 : .35 * Math.max(0, r)); f.drehpunkt(0, 0); this.setze(f, p, x, y + (.455 + .075) * (s < .9 ? 1 : 1), z, ry); return p;
  }
  draussen(dt) {
    const h = this.boden, [a, b] = this.wiese; this.wiesePlatz ||= [V(1.5, 0, -16.9), V(3.7, 0, -17.2)];
    this.runde4.forEach((f, i) => { f.t += dt; this.sitzen(f, i ? 2.95 : 2.0, i ? -18.52 : -20.12, i ? Math.PI / 2 : -Math.PI / 2, f.t, !i); });
    this.wiese.forEach((f, i) => { if (this.geht(f, dt, h)) return; f.t += dt; const o = this.wiesePlatz[i], g = h(o.x, o.z);
      if (f.sitzt) { const e = weich(f.t / .9), z0 = i ? -20.32 : -18.36, z1 = i ? -20.12 : -18.52, x = i ? 2.95 : 1.95, ry = i ? -Math.PI / 2 : Math.PI / 2, p = this.sitzen(f, x, z0 + (z1 - z0) * e, ry, f.t, i); if (e < 1) { const y1 = f.root.position.y, y0 = h(x, z0) + STAND * f.scale; this.setze(f, misch(P.stand, p, e), x, y0 + (y1 - y0) * e, z0 + (z1 - z0) * e, ry); } return; }
      if (!i) { const u = f.t % 7.4, e = wert([[.7, 0], [2.1, 1], [4.8, 1], [6.2, 0]], u), s = this.handstand(e, Math.sin(u * 3.6) * .03 * weich((e - .9) * 10)), ar = weich(u / .7) - weich((u - 6.3) / .8), p = e < .01 ? misch(P.stand, s.p, ar) : s.p; f.drehpunkt(0, 0); this.setze(f, p, o.x + Math.cos(.5) * (s.x + .78), g + s.y, o.z - Math.sin(.5) * (s.x + .78), .5); }
      else { const u = f.t * 1.15 % 1, j = 4 * u * (1 - u), v = .5 - .5 * Math.cos(f.t * 1.15 * Math.PI), kn = Math.max(0, 1 - j * 3); f.drehpunkt(0, 0); this.setze(f, { sl: .1, sr: .1, el: .15, er: .15, ab: .25 + 2.6 * v, lb: .04 + .42 * v, hl: .3 * kn, hr: .3 * kn, kl: -.6 * kn, kr: -.6 * kn, fl: .3 * kn - .7 * j, fr: .3 * kn - .7 * j }, o.x, g + (STAND - .05 * kn - .06 * v + .2 * j) * f.scale, o.z, -1.3); } }); void a; void b;
  }
  licht(dt) { // Abend am Turnerheim: Sonne sinkt, Fenster und Lichterkette gehen an
    feder(this, 'abend', this.wahl.heim === 1 ? klemm(1.6 - Math.abs(this.s - 6) * 2, 0, 1) : 0, this.still ? 9 : dt, .55); const a = this.abend, t = this.toene ||= ['#fff1dc', '#ff9d5c', '#eaf3ff', '#7f9be0', '#c79a68', '#4a4668'].map(c => new THREE.Color(c));
    if (a === this._ab) return; this._ab = a; this.sonne.intensity = 2.5 - 1.75 * a; this.sonne.color.lerpColors(t[0], t[1], a); this.himmel.intensity = .95 - .3 * a; this.himmel.color.lerpColors(t[2], t[3], a); this.himmel.groundColor.lerpColors(t[4], t[5], a); this.scene.environmentIntensity = .42 - .22 * a; this.kante.intensity = .7 + .3 * a; this.lampe.intensity = 9 * a; this.stoff.Fenster.emissiveIntensity = .3 + 1.9 * a; this.stoff.Lichter.emissiveIntensity = .25 + 3.2 * a;
  }
  groesse() { const w = this.canvas.clientWidth, h = this.canvas.clientHeight; if (!w || !h || (w === this._w && h === this._h)) return; this._w = w; this._h = h; this.r.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); }
  blicke(dt) { // Umschalter bewegen auch die Kamera: jedes Gerät hat seinen eigenen Blick
    KAMERA.forEach((k, i) => { const z = k.v ? k.v[this.wahl[i === 3 ? 'zirkel' : 'heim']] : k, b = this.blick[i], y = i === 5 ? (this.klettern - 7.5) * .13 : 0; for (const w of ['pos', 'ziel']) for (const c of ['x', 'y', 'z']) { const v = b[w + 'v'] ||= {}; v[c] = b[w][c]; v[c + 'V'] ||= 0; feder(v, c, z[w][c] + (c === 'y' ? y * (w === 'ziel' ? 1 : .8) : 0), this.still ? 9 : dt, .7); b[w][c] = v[c]; } });
  }
  anker(i) { const k = KAMERA[i]; if (i === 5) return V(-8.75, .45 + (this.jahr - 1) * .285, -.62); return (k.v ? k.v[this.wahl[i === 3 ? 'zirkel' : 'heim']] : k).anker; }
  kamera() {
    const s = klemm(this.s, 0, 6), i = Math.min(5, Math.floor(s)), u = s - i, e = weich(klemm((u - .14) / .72, 0, 1)), a = this.blick[i], b = this.blick[i + 1];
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
    const y = (g, v) => { g.scale.y = Math.max(.0001, v); g.visible = v > .001; }, el = (v) => v <= 0 ? 0 : v >= 1 ? 1 : 1 - Math.pow(2, -10 * v);
    const bo = ph(.27, .4); o.Boden.position.y = -.25 * (1 - bo); o.Boden.visible = bo > .01; o.Halle.visible = bo > .01; o.Halle.position.y = -.3 * (1 - bo);
    y(o.Waende, ph(.36, .56)); y(o.Glas, ph(.4, .56)); for (const n of ['Tuer_L', 'Tuer_R']) y(o[n], ph(.42, .56));
    const g = (n, a) => y(o[n], el(klemm((q - a) / .16, 0, 1))); g('Matten', .26); g('Kasten', .32); g('Sprungbrett', .36); g('Geraete', .34);
    const rr = ph(.46, .54); this.pendel.visible = rr > .02; this.pendel.scale.setScalar(1); this.pendel.scale.y = Math.max(.01, rr);
    this.sprossen.forEach((m, i) => { m.parent.visible = q > .48 + i * .008; });
    y(o.Gelaende, ph(.5, .74)); y(this.baum, ph(.6, .8)); for (const n of ['Haus', 'Fenster', 'Tisch', 'Lichter']) y(o[n], ph(.66, .82)); y(o.Rolle, ph(.34, .5)); this.brettchen.visible = q > .5;
    this.figuren.forEach((f, i) => { const v = q >= 1 ? 1 : el(klemm((q - .74 - i * .012) / .12, 0, 1)); f.root.visible = v > .01 && !f.weg; f.root.scale.setScalar(f.scale * Math.max(.01, v)); });
  }
  bild(dt = 0) {
    if (!this.fertig) return;
    this.t += dt; if (this.still) { this.s = this.sZiel; this.standbild(); } else feder(this, 's', this.sZiel, dt, .3);
    const k = 1 - Math.exp(-dt * 7); this.dreh.x += (this.dreh.zx - this.dreh.x) * k; this.dreh.y += (this.dreh.zy - this.dreh.y) * k;
    this.pendelSchritt(this.still ? 0 : Math.min(dt, .05)); this.beleben(this.still ? 0 : dt); this.aufbau(); this.licht(dt); this.blicke(dt); this.kamera(); this.groesse();
    this.r.render(this.scene, this.cam);
  }
  standbild() { // reduzierte Bewegung: jede Übung zeigt ihren wichtigsten Moment
    this.t = 1.45; const w = this.wahl; this.kinder.forEach((k, i) => { k.geh = null; k.hin = true; k.t = [[2.0, 0], [2.05, 1.35], [3, 1.2]][w.matte][i]; }); const f = this.springer; f.sp = w.kasten; f.t = [2.2, 2.25, 2.35][w.kasten]; this.wiese.forEach((x, i) => { if (x.geh) { const d = x.geh.danach; x.geh = null; d(); } x.t = i ? .4 : 3; }); this.runde4.forEach(x => { x.t = 1; });
  }
  // Leistung: Auflösung und Schatten senken, wenn es ruckelt
  messen(ms) { const m = this._m ||= { n: 0, s: 0 }; m.n++; m.s += Math.min(ms, 200); if (m.n < 45) return; const d = m.s / m.n; m.n = m.s = 0; if (d > 27 && this.pr > .7) { this.pr = Math.max(.7, this.pr * .78); this.r.setPixelRatio(this.pr); this._w = 0; if (this.pr < 1 && this.sonne.shadow.mapSize.x > 1024) { this.sonne.shadow.mapSize.set(1024, 1024); this.sonne.shadow.map?.dispose(); this.sonne.shadow.map = null; } } }
  aufSchirm(v) { const p = v.clone().project(this.cam); return { x: (p.x + 1) / 2 * this._w, y: (1 - p.y) / 2 * this._h, da: p.z < 1 }; }
}
