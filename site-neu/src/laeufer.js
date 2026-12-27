// Scroll-Läufer: Eine Figur turnt mit dem Lesefortschritt über die Bahn.
// Die Geräte stehen dort, wo ein Abschnitt beginnt. Ein Klick darauf führt hin.
import { P, STAND, folge, wert, weich, lauf, misch, klemm, feder } from './pose.js';
import { figur, BUNT } from './strich.js';
const T = '#0b2140', B = '#1450c8', R = '#ff4a1c', H = '#d9a35f', HE = '#edc793';
// Geräte, 44 breit, Boden bei y = 46
const BILD = {
  matte: `<rect x="2" y="40" width="40" height="6" rx="2.4" fill="${B}"/><path d="M15 40v6M29 40v6" stroke="${T}" stroke-width="1"/>`,
  kasten: `<path d="M9 46l1-5h24l1 5z" fill="${HE}"/><path d="M10.4 40.4l1-5h21.200l1 5z" fill="${H}"/><path d="M11.800 34.800l.8-4h18.800l.8 4z" fill="${HE}"/><rect x="12" y="26.500" width="20" height="5" rx="2" fill="#8a4b2a"/><path d="M19.500 43.500h5M19.500 38h5" stroke="${T}" stroke-width="1.6" stroke-linecap="round"/><path d="M-9 45.500Q0 45 7 41.500" fill="none" stroke="${H}" stroke-width="2" stroke-linecap="round"/>`,
  bank: `<rect x="3" y="35" width="38" height="3.600" rx="1.4" fill="${H}"/><path d="M9 38v8M35 38v8" stroke="#9a6235" stroke-width="3"/>`,
  ringe: `<g class="rig"><path d="M22 -2V11" stroke="${T}" stroke-width="1.6"/><circle cx="22" cy="14.500" r="3.600" fill="none" stroke="${H}" stroke-width="2.4"/></g>`,
  sprossen: `<path d="M10 46V13M34 46V13" stroke="#b97f42" stroke-width="2.6" stroke-linecap="round"/><path d="M10 41h24M10 36h24M10 31h24M10 26h24M10 21h24M10 16h24" stroke="${H}" stroke-width="2" stroke-linecap="round"/>`,
  heim: `<path d="M10 46V31h24v15z" fill="#fff"/><path d="M6 32.500L22 19l16 13.500z" fill="#8a4b2a"/><path d="M19 46v-8.500h6V46z" fill="${R}"/><path d="M12.500 35h4v4h-4zM27.500 35h4v4h-4z" fill="${HE}"/>`,
  huerde: `<path d="M8 46V33M36 46V33" stroke="${T}" stroke-width="2" stroke-linecap="round"/><rect x="5" y="31" width="34" height="5" rx="1.400" fill="#fff"/><path d="M5 32.400a1.400 1.400 0 0 1 1.400-1.400H13v5H6.400A1.400 1.400 0 0 1 5 34.600zM19 31h6v5h-6zM31 31h6.600a1.400 1.400 0 0 1 1.400 1.400v2.200a1.400 1.400 0 0 1-1.400 1.400H31z" fill="${R}"/>`,
  bock: `<path d="M14 36l-4 10M30 36l4 10M18 36l-1 10M26 36l1 10" stroke="${T}" stroke-width="2" stroke-linecap="round"/><rect x="9" y="29.500" width="26" height="8" rx="4" fill="#8a4b2a"/>`,
  ziel: `<path d="M22 46V12" stroke="${T}" stroke-width="2.200" stroke-linecap="round"/><path d="M22 13h16l-4 5.500 4 5.500H22z" fill="${R}"/>`,
};
const HOEHE = { bank: .5, huerde: .68, bock: .72, heim: 0 };
export function laeufer(root, { halte, springen, ruhig }) {
  const spur = root.querySelector('.spur'), feld = root.querySelector('.geraete'), man = root.querySelector('.man'), hell = root.querySelector('.spur-hell'), dunkel = root.querySelector('.spur-dunkel');
  let W = 1, m = 22, L = [], raf = 0, letzt = 0, blick = 1, kraft = 0, st = { x: 0, zw: 0 }, ziel = 0, sig = '', max = 1, jetzt = -1;
  const PAD = 26, fort = () => klemm(scrollY / max, 0, 1);
  function bauen() { // Geräte an die Abschnitte der sichtbaren Seite stellen
    W = root.clientWidth; m = root.clientHeight > 60 ? 21.5 : 18.5; max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    const neu = halte().map(h => ({ ...h, at: klemm(h.y / max, 0, 1) })).filter(h => h.at > .012 && h.at < .985), s = W + '|' + neu.map(h => h.name + Math.round(h.at * 400)).join(); schritt(); if (s === sig) return; sig = s;
    const X = (a) => PAD + a * (W - 2 * PAD); L = neu.map((h, i) => { const x = X(h.at); return { ...h, x, w: Math.min(h.art === 'ringe' ? 58 : 46, .46 * Math.min(x - (i ? X(neu[i - 1].at) : 0), (i < neu.length - 1 ? X(neu[i + 1].at) : W) - x)) }; });
    feld.innerHTML = L.map((h, i) => `<button type="button" class="ger" data-i="${i}" style="left:${h.x.toFixed(1)}px" aria-label="Zum Abschnitt ${h.name}"><svg viewBox="0 0 44 46" aria-hidden="true">${BILD[h.art] || BILD.huerde}</svg></button>`).join('') + `<span class="ger ziel" style="left:${W - PAD}px"><svg viewBox="0 0 44 46" aria-hidden="true">${BILD.ziel}</svg></span>`;
    const txt = L.map((h, i) => { const rest = (i < L.length - 1 ? L[i + 1].x : W - PAD) - h.x; return rest > h.name.length * 7.4 + 14 ? `<span style="left:${h.x.toFixed(1)}px">${h.name}</span>` : ''; }).join(''); dunkel.innerHTML = hell.innerHTML = txt;
    L.forEach((h, i) => { h.rig = feld.children[i].querySelector('.rig'); }); jetzt = -1; malen();
  }
  function haltung(x) { // Übung am Gerät: u läuft von -1 bis 1 durch die Station
    let nr = -1; for (let i = 0; i < L.length; i++) if (Math.abs(x - L[i].x) < L[i].w) nr = i; const lf = lauf(x / m * .62, kraft), ruhe = misch(P.stand, lf, kraft), h = L[nr]; for (const g of L) if (g.rig && g !== h && g.dreh) { g.rig.style.transform = ''; g.dreh = 0; }
    if (!h) return { p: x > W - PAD - 3 ? P.hoch : ruhe, x, y: STAND + lf.hub, rot: 0 };
    const u = (x - h.x) / h.w, e = (u + 1) / 2, rand = weich(e / .16) * weich((1 - e) / .16);
    if (h.art === 'matte') { const rot = -2 * Math.PI * weich((e - .18) / .64), p = misch(ruhe, folge([[.06, P.hoch], [.24, P.hocke], [.4, P.roll], [.62, P.roll], [.78, P.hocke], [.95, P.hoch]], e), rand), y = .27 + wert([[0, STAND], [.24, .4], [.4, .3], [.62, .3], [.78, .4], [1, STAND]], e); return { p, x: x + (.13 - (.13 * Math.cos(rot) - .1 * Math.sin(rot))) * m, y: y + (e > .1 && e < .9 ? .1 - (.13 * Math.sin(rot) + .1 * Math.cos(rot)) : 0), rot }; }
    if (h.art === 'kasten') { const q = klemm((e - .1) / .8, 0, 1), p = misch(ruhe, folge([[0, { sl: 1.2, sr: 1.2, hl: .5, hr: .5, kl: -.9, kr: -.9 }], [.16, { sp: -.4, sl: 2.2, sr: 2.2, hl: -.2, hr: -.2, fu: 1 }], [.36, { sp: -1, hd: .6, sl: 1, sr: 1.1, hl: 1.6, hr: 1.6, kl: -2, kr: -2, fu: 1 }], [.6, { sp: -.9, hd: .5, sl: .8, sr: .8, hl: 2.05, hr: 2.05, kl: -2.3, kr: -2.3, fu: 1 }], [.82, { sl: 2, sr: 2, hl: .5, hr: .5, kl: -.4, kr: -.4, fu: 1 }], [1, { sp: -.3, sl: 1.4, sr: 1.4, hl: .5, hr: .5, kl: -.6, kr: -.6 }]], q), rand); return { p, x, y: wert([[0, STAND], [.1, .8], [.3, 1.08], [.5, 1.2], [.7, 1.12], [.9, .84], [1, STAND]], e), rot: 0 }; }
    if (h.art === 'ringe') { const a = Math.sin(weich(klemm((e - .1) / .8, 0, 1)) * Math.PI * 3) * .75 * rand, hang = rand, py = 48 / m, l = py - (46 - 17) / m, k = a * hang; if (h.rig) { h.rig.style.transform = `rotate(${(-k * 57.3 * blick).toFixed(1)}deg)`; h.dreh = 1; } const d = l + .94, x1 = h.x + Math.sin(k) * d * m * blick, y1 = py - Math.cos(k) * d; return { p: misch(ruhe, { sl: Math.PI, sr: Math.PI, hl: .55 + k * .45, hr: .45 + k * .45, kl: -1.15, kr: -1.3, fu: 1 }, hang), x: x + (x1 - x) * hang, y: STAND + (y1 - STAND) * hang, rot: k * hang }; }
    if (h.art === 'sprossen') { const o = weich((e - .08) / .84), s = Math.sin(o * Math.PI); return { p: misch(ruhe, { sl: Math.PI - .3, sr: Math.PI + .3, hl: .08 + .8 * s, hr: -.08 - .8 * s, fu: s }, rand), x, y: wert([[0, STAND], [.25, .8], [.5, .9], [.75, .8], [1, STAND]], e), rot: -2 * Math.PI * o }; }
    if (h.art === 'heim') return { p: misch(ruhe, { ...P.hoch, hl: .5, kl: -.9, hr: -.35, kr: -.5, fu: 1 }, rand), x, y: STAND + .3 * (1 - u * u) * rand, rot: 0 };
    const o = 1 - u * u, hh = HOEHE[h.art] ?? .6; return { p: misch(ruhe, { sp: -.3, sl: 1.9, sr: -.9, el: .2, er: .3, hl: 1.42, kl: -.15, hr: -1.15, kr: -.75, fu: .8 }, weich(o * 1.3)), x, y: STAND + (hh - .28) * weich(o * 1.05) + .04, rot: 0 };
  }
  function malen() {
    const h = haltung(st.x), v = blick; man.innerHTML = figur({ ...h.p, rot: h.rot }, 0, 0, m, BUNT, { spiegel: v, zw: st.zw }).map(([c, d]) => `<path fill="${c}" d="${d}"/>`).join('');
    man.style.transform = `translate(${h.x.toFixed(1)}px,${(-h.y * m).toFixed(1)}px)`; hell.style.clipPath = `inset(0 ${(W - st.x).toFixed(1)}px 0 0)`;
    let n = -1; L.forEach((g, i) => { if (st.x >= g.x - 6) n = i; }); if (n !== jetzt) { jetzt = n; feld.querySelectorAll('button').forEach((b, i) => i === n ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')); }
  }
  function bild(t) {
    raf = 0; const dt = Math.min(.05, (t - letzt) / 1000 || .016); letzt = t; feder(st, 'x', ziel, dt, .17); const v = Math.abs(st.xV || 0); if (v > 12) blick = st.xV > 0 ? 1 : -1; kraft += ((v > 14 ? 1 : 0) - kraft) * (1 - Math.exp(-dt * (v > 14 ? 14 : 8))); st.zw += ((v > 14 ? -.7 : 0) - st.zw) * (1 - Math.exp(-dt * 7)); malen();
    if (st.x !== ziel || kraft > .01) raf = requestAnimationFrame(bild); else { kraft = 0; malen(); }
  }
  function schritt() { ziel = PAD + fort() * (W - 2 * PAD); if (ruhig) { st.x = ziel; if (L.length || W > 1) malen(); return; } if (!raf) { letzt = performance.now(); raf = requestAnimationFrame(bild); } }
  feld.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) springen(L[+b.dataset.i]); });
  let warte = 0; const spaeter = () => { clearTimeout(warte); warte = setTimeout(bauen, 60); };
  new ResizeObserver(spaeter).observe(document.body); new ResizeObserver(spaeter).observe(root); addEventListener('scroll', schritt, { passive: true }); void spur;
  bauen(); st.x = ziel; malen(); return { neu: () => { sig = ''; bauen(); } };
}
