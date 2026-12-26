// Turnfigur: weiche Körperform aus Blender (figur.glb) über einem Gelenkgerüst.
// Blickt in Richtung +X. Winkel in Radiant: 0 = Glied hängt nach unten, plus = nach vorne.
import * as THREE from 'three';
import { M, NULL, klemm, stufe } from './pose.js';
export * from './pose.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), S = Math.SQRT1_2;

// ---------- Aussehen: Kleidung und Gesicht entstehen im Shader aus der Ruhelage, dadurch bleiben die Kanten scharf
const FARBEN = { blau: '#2563eb', rot: '#ff4a1c', weiss: '#f6f8fa', gelb: '#f6b73c', tief: '#0b2140', himmel: '#8fbdf2' };
const HAUT = ['#edc7a6', '#a86f49', '#d9a679'], HAAR = { kurz: '#3a2a22', dutt: '#7a4a28', zopf: '#1f1a1c' };
function stoff({ trikot, akzent, hose, haut, lang, ski }) {
  const m = new THREE.MeshStandardMaterial({ roughness: .68, color: '#fff' }), u = {
    cH: { value: new THREE.Color(HAUT[haut]) }, cT: { value: new THREE.Color(FARBEN[trikot]) }, cA: { value: new THREE.Color(FARBEN[akzent]) }, cB: { value: new THREE.Color(FARBEN[hose]) }, uL: { value: lang ? 1 : 0 }, uSchuh: { value: ski ? 1 : 0 },
  };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vR;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvR=position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vR; uniform vec3 cH,cT,cA,cB; uniform float uL,uSchuh;
float k_(float d){ float w=fwidth(d)*.75+1e-5; return 1.-smoothstep(-w,w,d); }
float ell_(vec2 p,vec2 c,vec2 r){ return (length((p-c)/r)-1.)*min(r.x,r.y); }`)
      .replace('#include <color_fragment>', `vec3 r=vR; float z=abs(r.z); vec3 c=cH;
float t=(z-.165)*.70710678-(r.y-.41)*.70710678, bein=-.03-r.y;
float arm=step(.0,t)*step(.13,z)*step(abs((z-.165)*.70710678+(r.y-.41)*.70710678),.066);
if(r.y>.5){ // Gesicht: Wange, Brauen, Augen, Mund
  float vorn=step(.03,r.x);
  c=mix(c,mix(cH,vec3(.9,.28,.2),.3),vorn*(1.-smoothstep(.006,.022,length((vec2(z,r.y)-vec2(.047,.607))))) );
  c=mix(c,vec3(.03,.035,.06),vorn*k_(ell_(vec2(z,r.y),vec2(.034,.648),vec2(.0078,.0125))));
  c=mix(c,vec3(1.),vorn*k_(length(vec2(r.z,r.y)-vec2(.034*sign(r.z)+.003,.653))-.0027));
  c=mix(c,vec3(.13,.07,.05),vorn*k_(max(abs(r.y-.676+(z-.035)*(z-.035)*9.)-.0032,abs(z-.036)-.016)));
  float mu=abs(r.y-(.578+r.z*r.z*7.))-.0028; c=mix(c,vec3(.42,.1,.08),vorn*k_(max(mu,z-.024)));
} else if(arm>.5){
  c=mix(c,cT,k_(t-mix(.115,.44,uSchuh))); c=mix(c,cA,k_(abs(t-mix(.108,.43,uSchuh))-.0075));
  c=mix(c,cA,k_(abs(t-.468)-.016)*(1.-uSchuh));
} else {
  float hals=ell_(vec2(z,min(r.y,.47-.0*r.x)),vec2(0.,.47+.03*step(r.x,0.)),vec2(.072,.082));
  float hemd=(1.-k_(hals))*k_(.035-r.y); c=mix(c,cT,hemd);
  c=mix(c,cA,k_(abs(hals-.005)-.005));
  c=mix(c,cA,k_(abs(r.y-.262)-.017)+k_(abs(r.y-.222)-.005));
  float hosE=mix(.17,.70,uL); float ho=k_(r.y-.035)*k_(bein-hosE); c=mix(c,cB,ho);
  c=mix(c,cA,ho*k_(abs(r.x)-.008)*step(.075,z)*step(.0,bein+.03));
  c=mix(c,cA,k_(abs(bein-hosE+.004)-.005)*(1.-uL));
  c=mix(c,vec3(.93,.95,.98),k_(.795-bein)*(1.-step(.001,uSchuh))); c=mix(c,vec3(.02,.06,.16),k_(.832-bein)); c=mix(c,vec3(.95),k_(.848-bein));
  c=mix(c,vec3(.05,.07,.12),uSchuh*k_(.66-bein)); c=mix(c,cA,uSchuh*k_(abs(bein-.72)-.012));
}
diffuseColor.rgb=c;`);
  };
  m.customProgramCacheKey = () => 'figur';
  return m;
}

// ---------- Form laden und Gewichte berechnen (jedes Gelenk hat einen halb mitdrehenden Zwischenknochen, so bleiben Knie und Schultern rund)
let form = null;
export async function figurLaden(loader, url) {
  const g = await loader.loadAsync(url), o = {}; g.scene.updateMatrixWorld(true);
  g.scene.traverse(m => {
    if (!m.isMesh) return; const a = m.geometry, n = a.attributes.position.count, p = new Float32Array(n * 3), q = new Float32Array(n * 3), v = V(), nm = new THREE.Matrix3().getNormalMatrix(m.matrixWorld);
    for (let i = 0; i < n; i++) { v.fromBufferAttribute(a.attributes.position, i).applyMatrix4(m.matrixWorld).toArray(p, i * 3); v.fromBufferAttribute(a.attributes.normal, i).applyMatrix3(nm).normalize().toArray(q, i * 3); }
    const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.BufferAttribute(p, 3)); b.setAttribute('normal', new THREE.BufferAttribute(q, 3)); b.setIndex(a.index); o[m.name] = b;
  });
  form = o; gewichte(o.Koerper);
}
const KN = ['leib', 'mitte', 'rumpf', 'hals', 'kopf', 'sl_', 'sl', 'el_', 'el', 'sr_', 'sr', 'er_', 'er', 'hl_', 'hl', 'kl_', 'kl', 'fl', 'hr_', 'hr', 'kr_', 'kr', 'fr'], NR = Object.fromEntries(KN.map((k, i) => [k, i]));
function gewichte(g) {
  const P = g.attributes.position, n = P.count, I = new Uint16Array(n * 4), W = new Float32Array(n * 4);
  // Übergang Eltern -> Zwischenknochen -> Kind entlang der Achse t
  const gelenk = (w, aus, zw, nach, t, r) => { const h = w[aus] || 0; if (!h) return; const a = stufe(-r, 0, t), b = stufe(0, r, t); w[aus] = h * (1 - a); w[zw] = h * (a - b); w[nach] = h * b; };
  for (let i = 0; i < n; i++) {
    const x = P.getX(i), y = P.getY(i), z0 = P.getZ(i), z = Math.abs(z0), s = z0 < 0 ? 'l' : 'r', w = {};
    const t = (z - .165) * S - (y - .41) * S, q = Math.hypot((z - .165) * S + (y - .41) * S, x), arm = (z > .12 && y > -.2 && t > -.09 ? 1 - stufe(.062, .1, q - Math.max(0, t - .05) * 2) : 0) * stufe(-.02, .1, z - .1);
    const len = Math.sin(.1), co = Math.cos(.1), tb = (-.03 - y) * co + (z - .078) * len;
    const oben = {}, leib = 1 - stufe(.02, .2, y);
    if (y > .47) { oben.rumpf = 1; gelenk(oben, 'rumpf', 'hals', 'kopf', y - .52, .04); }
    else { oben.rumpf = 1; if (arm > 0) { const a = {}; a.rumpf = 1; gelenk(a, 'rumpf', 's' + s + '_', 's' + s, t, .075); for (const k in a) a[k] *= arm; for (const k in a) oben[k] = (oben[k] === 1 && k === 'rumpf' ? 1 - arm : oben[k] || 0) + a[k]; const os = oben['s' + s] || 0; if (os > 0) { gelenk(oben, 's' + s, 'e' + s + '_', 'e' + s, t - M.ober, .05); } } }
    if (y > .02 && leib > 0 && z < .19) { const v = stufe(.0, .22, y); w.leib = 1 - stufe(0, .5, v); w.mitte = stufe(0, .5, v) - stufe(.5, 1, v); const o = stufe(.5, 1, v); for (const k in oben) w[k] = (w[k] || 0) + oben[k] * o; }
    else if (y > .02 || z > .19 && y > -.2) Object.assign(w, oben);
    else {
      // vorne beginnt das Bein höher als hinten, damit die Hocke sauber faltet
      const lg = stufe(.0, .035, z); w.leib = 1; const th = tb + .012 + klemm(x, -.06, .06) * .35; gelenk(w, 'leib', 'h' + s + '_', 'h' + s, th, .075);
      if (lg < 1) { const a = w['h' + s + '_'] || 0, b = w['h' + s] || 0; w.leib += (a + b) * (1 - lg) * .5; w['h' + s + '_'] = a * (.5 + .5 * lg); w['h' + s] = b * (.5 + .5 * lg); }
      if (tb > .3) gelenk(w, 'h' + s, 'k' + s + '_', 'k' + s, tb - M.schenkel, .058);
      if (tb > .7) { const h = w['k' + s] || 0, a = stufe(-.03, .022, tb - .79 + klemm(x - .02, 0, .1) * .8); w['k' + s] = h * (1 - a); w['f' + s] = h * a; }
    }
    const l = Object.entries(w).filter(e => e[1] > .002).sort((a, b) => b[1] - a[1]).slice(0, 4), su = l.reduce((a, e) => a + e[1], 0) || 1; if (!l.length) l.push(['leib', 1]);
    l.forEach(([k, v], j) => { I[i * 4 + j] = NR[k]; W[i * 4 + j] = v / su; });
  }
  g.setAttribute('skinIndex', new THREE.BufferAttribute(I, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(W, 4));
}

const Q = new THREE.Quaternion(), Q0 = new THREE.Quaternion();
export class Figur {
  constructor({ trikot = 'blau', akzent = 'weiss', hose = 'tief', scale = 1, haut = 0, haar = 'kurz', lang = false, ski = false } = {}) {
    this.root = new THREE.Group(); this.root.scale.setScalar(scale); this.scale = scale;
    this.dreh = new THREE.Group(); this.root.add(this.dreh);
    const b = this.b = {}, kn = (n, p, x, y, z) => { const o = new THREE.Bone(); o.name = n; o.position.set(x, y, z); o.rotation.order = 'ZXY'; p.add(o); b[n] = o; return o; };
    this.leib = kn('leib', this.dreh, 0, 0, 0); kn('mitte', this.leib, 0, .1, 0); this.rumpf = kn('rumpf', this.leib, 0, .1, 0);
    kn('hals', this.rumpf, 0, .42, 0); this.kopf = kn('kopf', this.rumpf, 0, .42, 0);
    for (const [s, z] of [['l', -1], ['r', 1]]) {
      kn('s' + s + '_', this.rumpf, 0, .31, z * .165); const a = kn('s' + s, this.rumpf, 0, .31, z * .165); kn('e' + s + '_', a, 0, -M.ober, 0); kn('e' + s, a, 0, -M.ober, 0);
      kn('h' + s + '_', this.leib, 0, -.03, z * .078); const h = kn('h' + s, this.leib, 0, -.03, z * .078); kn('k' + s + '_', h, 0, -M.schenkel, 0); const k = kn('k' + s, h, 0, -M.schenkel, 0); kn('f' + s, k, 0, -.392, 0);
    }
    this.g = b; this.ruhe = null;
    // Ruhelage der Form: Arme 45 Grad, Beine 0,1 Radiant geöffnet
    this.pose({ ab: Math.PI / 4, lb: .1 }); this.ruhe = Object.fromEntries(KN.map(k => [k, b[k].quaternion.clone()]));
    for (const k of KN) if (k.endsWith('_')) b[k].quaternion.copy(b[k.slice(0, -1)].quaternion);
    b.mitte.quaternion.copy(b.rumpf.quaternion); b.hals.quaternion.copy(b.kopf.quaternion); this.root.scale.setScalar(1); this.root.updateMatrixWorld(true);
    this.stoff = stoff({ trikot, akzent, hose, haut, lang, ski });
    const netz = this.netz = new THREE.SkinnedMesh(form.Koerper, this.stoff); netz.castShadow = netz.receiveShadow = true; netz.frustumCulled = false; this.leib.add(netz); netz.updateMatrixWorld(true);
    const sk = new THREE.Skeleton(KN.map(k => b[k])); netz.bind(sk, netz.matrixWorld);
    const hm = new THREE.MeshStandardMaterial({ color: HAAR[haar], roughness: .55 }), hz = this.haar = new THREE.Mesh(form['Haar_' + haar], hm); hz.position.y = -.52; hz.castShadow = true; this.kopf.add(hz);
    if (haar === 'zopf') { const z = this.zopf = new THREE.Mesh(form.Zopf, hm); z.position.set(-.125, .18, 0); z.castShadow = true; this.kopf.add(z); const r = new THREE.Mesh(new THREE.TorusGeometry(.021, .008, 8, 18), new THREE.MeshStandardMaterial({ color: FARBEN[akzent] })); r.position.copy(z.position); r.rotation.y = Math.PI / 2; this.kopf.add(r); }
    this.root.scale.setScalar(scale); this.zw = 0; this.zv = 0; this.p = { ...NULL }; this.pose({});
  }
  // Drehpunkt für Rollen und Salto relativ zur Hüfte
  drehpunkt(x, y) { this.dreh.position.set(x, y, 0); this.leib.position.set(-x, -y, 0); }
  pose(p) {
    const q = { ...NULL, ...p }, g = this.g; q.fl ??= -q.fu * 1.15; q.fr ??= -q.fu * 1.15; this.p = q;
    this.dreh.rotation.set(q.rx, 0, q.rot); g.rumpf.rotation.z = q.sp; g.kopf.rotation.z = q.hd;
    g.sl.rotation.set(q.ab, 0, q.sl); g.sr.rotation.set(-q.ab, 0, q.sr); g.el.rotation.z = q.el; g.er.rotation.z = q.er;
    g.hl.rotation.set(q.lb, 0, q.hl); g.hr.rotation.set(-q.lb, 0, q.hr); g.kl.rotation.z = q.kl; g.kr.rotation.z = q.kr;
    g.fl.rotation.z = q.fl; g.fr.rotation.z = q.fr;
    if (!this.ruhe) return;
    const halb = (z, k) => { Q0.copy(this.ruhe[k]); Q.copy(g[k].quaternion); g[z].quaternion.slerpQuaternions(Q0, Q, .5); };
    for (const k of ['sl', 'sr', 'el', 'er', 'hl', 'hr', 'kl', 'kr']) halb(k + '_', k); halb('mitte', 'rumpf'); halb('hals', 'kopf');
  }
  // Pferdeschwanz schwingt nach
  nach(dt) {
    if (!this.zopf || !dt) return; const o = this.kopf.getWorldPosition(this._a ||= V()), v = this._v ||= V(); if (this._o) v.copy(o).sub(this._o).divideScalar(dt).clampLength(0, 6); else { this._o = V(); v.set(0, 0, 0); } this._o.copy(o);
    const e = this.kopf.matrixWorld.elements, vx = v.x * e[0] + v.y * e[1] + v.z * e[2], gx = -e[1], gy = -e[5]; // Geschwindigkeit und Schwerkraft im Kopf
    const ziel = klemm(Math.atan2(gx, -gy) * .8 - vx * .28 + v.y * -.12, -1.9, .5); this.zv += ((ziel - this.zw) * 90 - this.zv * 9) * Math.min(dt, .033); this.zw = klemm(this.zw + this.zv * Math.min(dt, .033), -2.2, .55); this.zopf.rotation.z = this.zw;
  }
}
