import { STATIONEN } from './inhalt.mjs';
import { laeufer } from './laeufer.js';
import { wechsel } from './uebergang.js';
const $ = (s, w = document) => w.querySelector(s), $$ = (s, w = document) => [...w.querySelectorAll(s)], html = document.documentElement;
const ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches, klein = matchMedia('(max-width:900px)');
const FARBE = ['#cfe1f6', '#dbe8f8', '#f3dcb8', '#cfe1f6', '#c4d9f4', '#f3dcb8', '#d6e9fb'];

// ---------- Seiten
const seiten = $$('[data-seite]'); let seite = 'start';
let lf = null;
const zu = () => { const id = decodeURIComponent(location.hash.slice(1)) || 'start', el = document.getElementById(id), s = el?.closest('[data-seite]') || $('#start'); return { el, s }; };
function tausche() { // Seite wechseln, ohne Bewegung
  const { el, s } = zu(); seite = s.dataset.seite; seiten.forEach(x => x.classList.toggle('an', x === s));
  $$('#menue li a').forEach(a => a.getAttribute('href') === '#' + seite ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  if (el && el !== s && s.contains(el)) el.scrollIntoView({ behavior: 'instant' }); else scrollTo({ top: 0, behavior: 'instant' });
  $$('.linien').forEach(c => c._neu?.()); lf?.neu(); if (welt && seite === 'start') welt.s = lage(); rollen(); wecken();
}
function zeige() {
  const { el, s } = zu(), gleich = s.dataset.seite === seite; if (html.classList.contains('menue-auf')) menue(false);
  if (gleich) { if (el === s || !el) scrollTo({ top: 0, behavior: ruhig ? 'instant' : 'smooth' }); else el.scrollIntoView({ behavior: ruhig ? 'instant' : 'smooth' }); return; }
  if (ruhig || introAn) return tausche(); s.dataset.seite && wechsel(s.dataset.seite, () => { tausche(); $('#inhalt').focus({ preventScroll: true }); });
}
const mk = $('.mknopf');
function menue(auf) { const war = html.classList.contains('menue-auf'); html.classList.toggle('menue-auf', auf); mk.setAttribute('aria-expanded', auf); mk.setAttribute('aria-label', auf ? 'Navigation schließen' : 'Navigation öffnen'); $('#inhalt').inert = $('footer').inert = auf; if (auf) $('#menue canvas')._neu?.(); if (war && !auf) mk.focus({ preventScroll: true }); }
mk.onclick = () => menue(!html.classList.contains('menue-auf'));
document.addEventListener('click', (e) => { const a = e.target.closest('a[href^="#"]'); if (a && a.getAttribute('href') === location.hash) { e.preventDefault(); zeige(); } if (a?.classList.contains('sprung')) { e.preventDefault(); $('#inhalt').focus(); } });
addEventListener('hashchange', zeige);

// ---------- Rundgang
const st = $$('.st'), buehne = $('.buehne'), out = $('.leiste output'), marken = $$('.mark'), schild = $('.schild'), st0 = $('.marken');
let welt = null, KA, MA, akt = -1, selbst = 0, introAn = html.classList.contains('intro');
const mitte = (el) => { const r = el.getBoundingClientRect(); return r.top + Math.min(r.height, platz()) / 2; }, platz = () => innerHeight - oben();
const oben = () => klein.matches ? $('.halter').offsetHeight + parseFloat(getComputedStyle(html).scrollPaddingTop) - 16 : parseFloat(getComputedStyle(html).scrollPaddingTop) - 16;
function lage() { // Station als Kommazahl aus der Scrollposition
  if (seite !== 'start') return 0;
  if (klein.matches) { // Handy: erst wechseln, wenn der nächste Text von unten hereinkommt
    const o = oben(), t = st.map(e => e.getBoundingClientRect().top); let i = 0; while (i < t.length - 1 && t[i + 1] <= o + 2) i++;
    return i === t.length - 1 ? i : i + Math.max(0, Math.min(1, 1 - (t[i + 1] - o) / platz()));
  }
  const ziel = oben() + platz() / 2, m = st.map(mitte);
  if (m[0] >= ziel) return 0; for (let i = 1; i < m.length; i++) if (m[i] >= ziel) return i - 1 + (ziel - m[i - 1]) / (m[i] - m[i - 1]); return m.length - 1;
}
function geh(i) { i = Math.max(0, Math.min(st.length - 1, i)); const r = st[i].getBoundingClientRect(), y = i === 0 ? 0 : scrollY + (klein.matches ? r.top - oben() : r.top + Math.min(r.height, platz()) / 2 - oben() - platz() / 2); scrollTo({ top: y, behavior: ruhig ? 'auto' : 'smooth' }); }
function beschriften(n) { const S = STATIONEN[n]; $('span', schild).textContent = S.id === 'sprossen' ? $('.jahre [aria-pressed=true]').textContent : [].concat(S.schild || '')[welt?.wahl[S.id] ?? 0] ?? S.schild ?? ''; }
function licht() { const n = Math.max(0, akt); buehne.style.setProperty('--b', n === 6 && welt?.wahl.heim ? '#6f86bd' : FARBE[n]); beschriften(n); }
function rollen() {
  if (seite !== 'start') return; const s = lage(), n = Math.round(s); if (welt) { welt.sZiel = ruhig ? n : s; wecken(); }
  if (n !== akt) { akt = n; const S = STATIONEN[n]; out.firstChild.textContent = S.name; $('small', out).textContent = `${n + 1} von ${st.length}`; licht(); $('[data-schritt="-1"]').disabled = n === 0; $('[data-schritt="1"]').disabled = n === st.length - 1; beschriften(n); if (!welt) $('.post').src = `bilder/s${n}.webp`; if (welt) { welt.dreh.zx = welt.dreh.zy = 0; } }
}
addEventListener('scroll', rollen, { passive: true }); addEventListener('resize', () => { rollen(); wecken(); });
$$('[data-geh]').forEach(b => b.onclick = () => { stopp(); geh(+b.dataset.geh); });
$$('[data-schritt]').forEach(b => b.onclick = () => { stopp(); geh(akt + +b.dataset.schritt); });
const sb = $('#selbst'), stopp = () => { if (!selbst) return; clearInterval(selbst); selbst = 0; sb.setAttribute('aria-pressed', false); sb.setAttribute('aria-label', 'Selbstlauf starten'); sb.innerHTML = '<svg viewBox="0 0 24 24"><path d="M8 5l11 7-11 7z"/></svg>'; };
sb.onclick = () => { if (selbst) return stopp(); sb.setAttribute('aria-pressed', true); sb.setAttribute('aria-label', 'Selbstlauf anhalten'); sb.innerHTML = '<svg viewBox="0 0 24 24"><path d="M8 5v14M16 5v14"/></svg>'; const w = () => akt < st.length - 1 ? geh(akt + 1) : stopp(); w(); if (akt < st.length - 1) selbst = setInterval(w, 8000); };
for (const ev of ['wheel', 'touchmove']) addEventListener(ev, stopp, { passive: true });
addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && html.classList.contains('menue-auf')) return menue(false);
  if (seite !== 'start' || introAn || html.classList.contains('menue-auf') || /INPUT|SELECT|TEXTAREA/.test(document.activeElement?.tagName) || e.altKey || e.ctrlKey || e.metaKey) return;
  if (st[st.length - 1].getBoundingClientRect().bottom < 0) return;
  const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); stopp(); geh(akt + d); }
});

// Die Markierung im Umschalter gleitet mit
function daumen(g) { const b = $('[aria-pressed=true]', g); if (!b || !b.offsetWidth) return; g.style.setProperty('--x', b.offsetLeft + 'px'); g.style.setProperty('--y', b.offsetTop + 'px'); g.style.setProperty('--w', b.offsetWidth + 'px'); g.classList.add('gleit'); }
const sch = $$('.schalter'), ro = new ResizeObserver(es => es.forEach(e => daumen(e.target))); sch.forEach(g => { ro.observe(g); g.addEventListener('click', () => { requestAnimationFrame(() => daumen(g)); const t = g.nextElementSibling; if (!ruhig) t.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.16,1,.3,1)' }); }); });
$$('[data-schalter]').forEach(g => g.onclick = (e) => { const b = e.target.closest('button'); if (!b) return; const k = +b.dataset.k, id = g.dataset.schalter; $$('button', g).forEach(x => x.setAttribute('aria-pressed', x === b)); g.nextElementSibling.textContent = STATIONEN.find(s => s.id === id).sinfo[k]; if (welt) { welt.waehle(id, k); licht(); wecken(); } });
$('.jahre').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; $$('.jahre button').forEach(x => x.setAttribute('aria-pressed', x === b)); $('#jahrtext').textContent = b.dataset.t; if (welt) { welt.jahr = +b.dataset.s; beschriften(5); wecken(); } };
$('#schwung').onclick = () => { if (!welt) return; const gut = welt.schwungHolen(); $('#ringtext').textContent = gut ? (Math.abs(welt.ring.max || 0) > .75 ? 'So hoch schwingt nur, wer den Moment trifft. Stark.' : 'Genau im richtigen Moment.') : 'Knapp daneben. Drück, wenn die Figur ganz unten ist.'; wecken(); };

// Schleife: läuft nur, wenn die Bühne zu sehen ist
let raf = 0, zul = 0, sichtbar = true; const mess = $('#mess');
new IntersectionObserver(e => { sichtbar = e[0].isIntersecting; if (sichtbar) wecken(); }).observe(buehne);
function wecken() { if (!raf && welt && !document.hidden) { zul = performance.now(); raf = requestAnimationFrame(schleife); } }
document.addEventListener('visibilitychange', wecken);
function schleife(t) {
  raf = 0; const dt = Math.min(.1, (t - zul) / 1000); if (zul && !introAn) welt.messen(t - zul); zul = t;
  if (seite !== 'start' || (!sichtbar && !introAn) || document.hidden) return;
  welt.bild(dt); punkte(); if (Math.abs(welt.s - 4) < .8) mess.style.transform = `scaleX(${Math.min(1, Math.abs(welt.ring.max || .3) / .95)})`;
  if (!ruhig) raf = requestAnimationFrame(schleife);
}
function punkte() {
  const s = welt.s, ueb = s < .45 && !introAn; st0.classList.toggle('an', ueb); buehne.classList.toggle('ueb', ueb);
  if (ueb) { const p = MA.map((v, i) => i ? welt.aufSchirm(v) : null).slice(1), min = klein.matches ? 46 : 40;
    for (let r = 0; r < 6; r++) for (let a = 0; a < p.length; a++) for (let b = a + 1; b < p.length; b++) { const dx = p[b].x - p[a].x, dy = p[b].y - p[a].y, d = Math.hypot(dx, dy) || 1; if (d < min) { const k = (min - d) / 2 / d; p[a].x -= dx * k; p[a].y -= dy * k; p[b].x += dx * k; p[b].y += dy * k; } }
    marken.forEach((m, i) => { m.style.transform = `translate(${Math.max(24, Math.min(welt._w - 24, p[i].x)).toFixed(1)}px,${Math.max(24, Math.min(welt._h - 24, p[i].y)).toFixed(1)}px)`; }); }
  const n = Math.round(s), k = KA[n]; const an = n > 0 && Math.abs(s - n) < .16; schild.classList.toggle('an', an);
  if (an) { const q = welt.aufSchirm(welt.anker(n)); schild.classList.toggle('links', q.x > welt._w * .55); schild.style.transform = `translate(${q.x.toFixed(1)}px,${Math.min(q.y, welt._h - (klein.matches ? 72 : 150)).toFixed(1)}px)`; }
}
// Drehen mit Maus oder Finger
const cv = $('#welt'); let zieh = null;
cv.onpointerdown = (e) => { if (!welt || introAn) return; zieh = [e.clientX, e.clientY, welt.dreh.zx, welt.dreh.zy]; cv.setPointerCapture(e.pointerId); };
cv.onpointermove = (e) => { if (!zieh) return; const g = akt === 0 ? 1.1 : .55; welt.dreh.zx = Math.max(-g, Math.min(g, zieh[2] - (e.clientX - zieh[0]) * .005)); if (e.pointerType === 'mouse') welt.dreh.zy = Math.max(-.35, Math.min(.3, zieh[3] - (e.clientY - zieh[1]) * .004)); if (ruhig) { welt.dreh.x = welt.dreh.zx; welt.dreh.y = welt.dreh.zy; } wecken(); };
cv.onpointerup = cv.onpointercancel = () => { zieh = null; };

// ---------- Einstieg
let ueber = false; const lad = $('.einstieg .lad');
function introEnde() { introAn = false; html.classList.remove('intro', 'hallt', 'rueckt'); buehne.classList.remove('start'); if (welt) welt.intro = 1; rollen(); wecken(); }
function skip(e) { if (!introAn || (e?.type === 'keydown' && !['Escape', ' ', 'Enter'].includes(e.key))) return; e?.preventDefault?.(); ueber = true; }
$('#ueber').onclick = skip; for (const ev of ['keydown', 'wheel', 'touchmove']) addEventListener(ev, skip, { passive: false });
async function einstieg() {
  scrollTo(0, 0); const t0 = performance.now(), D = 7400; let q = 0;
  await new Promise((fertig) => { const f = (t) => { if (ueber) return fertig(); q = Math.min(1, (t - t0) / D); welt.intro = q < 1 ? q : .9999; lad.style.transform = `scaleX(${.3 + .7 * q})`; if (q > .27) html.classList.add('hallt'); q < 1 ? requestAnimationFrame(f) : fertig(); }; requestAnimationFrame(f); });
  if (ueber) return introEnde();
  // Die Welt rückt an ihren Platz auf der Startseite
  html.classList.remove('intro'); const r = buehne.getBoundingClientRect(); html.classList.add('intro', 'rueckt'); for (const [k, v] of [['l', r.left], ['t', r.top], ['w', r.width], ['h', r.height]]) buehne.style.setProperty('--' + k, v + 'px');
  buehne.classList.add('start'); void buehne.offsetWidth; buehne.classList.remove('start'); await new Promise(a => setTimeout(a, 1250)); introEnde();
}
async function start3d() {
  if (!html.dataset.gl) return introEnde();
  const not = setTimeout(() => introAn && !welt && introEnde(), 9000);   // langsames Netz: nicht warten lassen
  try {
    const m = await import('./welt.js'); KA = m.KAMERA; MA = m.MARKER; const w = new m.Welt(cv, { still: ruhig });
    await w.laden('welt.glb', p => { lad.style.transform = `scaleX(${p * .3})`; }); clearTimeout(not);
    w.intro = introAn ? 0 : 1; w.s = w.sZiel = Math.max(0, lage()); welt = w; window.__welt = w; w.bild(0); if (introAn) w.r.compile(w.scene, w.cam); html.classList.add('da'); akt = -1; rollen(); wecken(); if (introAn) await einstieg();
  } catch (err) { console.warn('3D nicht verfügbar:', err.message); clearTimeout(not); html.classList.remove('da'); html.dataset.gl = ''; welt = null; introEnde(); }
}

// ---------- Linienmotiv: Hallenlinien weichen dem Zeiger aus
$$('.linien').forEach((c) => {
  const x = c.getContext('2d'), box = c.parentElement; let w, h, px = -999, py = -999, zx = -999, zy = -999, l = 0; const hell = box.id === 'menue' || box.classList.contains('hell');
  const weg = [], kreis = (a, b, r, u = 0, v = 7) => { const p = []; for (let i = 0; i <= 90; i++) { const t = u + (Math.min(v, u + Math.PI * 2) - u) * i / 90; p.push([a + Math.cos(t) * r, b + Math.sin(t) * r]); } weg.push(p); }, ger = (a, b, d, e) => { const p = []; for (let i = 0; i <= 70; i++) p.push([a + (d - a) * i / 70, b + (e - b) * i / 70]); weg.push(p); };
  function neu() { w = c.clientWidth; h = c.clientHeight; if (!w) return; const d = Math.min(2, devicePixelRatio || 1); c.width = w * d; c.height = h * d; x.setTransform(d, 0, 0, d, 0, 0); weg.length = 0; const m = Math.max(w * .72, 300), r = Math.min(h * .27, 170); ger(m, -20, m, h + 20); if (box.id === 'menue') kreis(m, h * .42, r); else weg.push([]); kreis(w + r * .3, h * .42, r * 2.1, Math.PI / 2, Math.PI * 1.5); ger(m - r * 2.6, -20, m - r * 2.6, h * .3); ger(-20, h * .1, w + 20, h * .1); ger(m, h * .84, w + 20, h * .84); mal(); }
  function mal() { x.clearRect(0, 0, w, h); x.lineWidth = 2; x.lineCap = 'round'; weg.forEach((p, i) => { x.strokeStyle = i === 1 ? (box.classList.contains('rot') ? '#0b2140' : '#ff4a1c') : hell ? 'rgba(255,255,255,.5)' : 'rgba(11,33,64,.34)'; x.beginPath(); p.forEach(([a, b], j) => { const dx = a - px, dy = b - py, d = Math.hypot(dx, dy) || 1, k = 46 * Math.exp(-(d * d) / 9000); a += dx / d * k; b += dy / d * k; j ? x.lineTo(a, b) : x.moveTo(a, b); }); x.stroke(); }); }
  function gleit() { l = 0; px += (zx - px) * .16; py += (zy - py) * .16; mal(); if (Math.hypot(zx - px, zy - py) > .4) l = requestAnimationFrame(gleit); }
  if (!ruhig) box.addEventListener('pointermove', (e) => { const r = c.getBoundingClientRect(); zx = e.clientX - r.left; zy = e.clientY - r.top; if (px < -900) { px = zx; py = zy; } if (!l) l = requestAnimationFrame(gleit); });
  c._neu = neu; new ResizeObserver(neu).observe(c);
});

// ---------- Läufer oben und Grafiken, die sich einmal aufbauen
const lageOben = (e) => { const i = st.indexOf(e); if (i < 0) return scrollY + e.getBoundingClientRect().top - parseFloat(getComputedStyle(html).scrollPaddingTop); const r = e.getBoundingClientRect(); return scrollY + (klein.matches ? r.top - oben() : r.top + Math.min(r.height, platz()) / 2 - oben() - platz() / 2); };
lf = laeufer($('.bahn'), { ruhig, halte: () => $$('[data-seite].an [data-halt]').map(e => { const [name, art] = e.dataset.halt.split('|'); return { name, art, el: e, y: lageOben(e) }; }), springen: (h) => { stopp(); const i = st.indexOf(h.el); i >= 0 ? geh(i) : scrollTo({ top: lageOben(h.el), behavior: ruhig ? 'instant' : 'smooth' }); } });
if (!ruhig) { const gz = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { gz.unobserve(e.target); e.target.classList.add('baut'); } }), { threshold: .3 }); $$('.gr:not(.zeichen):not(.weg-gr)').forEach(e => gz.observe(e)); }
// ---------- Zahlen zählen einmal hoch
const io = new IntersectionObserver((es) => es.forEach(e => { if (!e.isIntersecting) return; io.unobserve(e.target); const z = +e.target.dataset.zahl, t0 = performance.now(), f = (t) => { const u = Math.min(1, (t - t0) / 1100); e.target.textContent = Math.round(z * (1 - (1 - u) ** 3)); if (u < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); }), { threshold: .6 });
if (!ruhig) $$('[data-zahl]').forEach(e => io.observe(e));
// ---------- Geschichte: Marke steigt auf der Sprossenwand mit
const ein = $$('.eintrag'), mar = $('.wand .marker'); addEventListener('scroll', () => { if (seite !== 'geschichte') return; let a = ein[0]; for (const e of ein) if (e.getBoundingClientRect().top < innerHeight * .5) a = e; mar.style.transform = `translateY(${620 - (a.dataset.jahr - 1906) / 120 * 590}px)`; }, { passive: true });

// ---------- Anmeldung
const fo = $('#anmeldung'), f = (i) => $('#f-' + i);
function geboren() { const t = +f('tag').value, m = +f('monat').value, j = +f('jahr').value; if (!t || !m || j < 1900) return null; const d = new Date(j, m - 1, t); return d.getDate() === t && d.getMonth() === m - 1 && d <= new Date() ? d : null; }
function alter() { const d = geboren(), n = new Date(); if (!d) return null; let a = n.getFullYear() - d.getFullYear(); if (n < new Date(n.getFullYear(), d.getMonth(), d.getDate())) a--; return a; }
function frisch() { const a = alter(), voll = f('tag').value && f('monat').value && f('jahr').value.length === 4; $('#alter').textContent = a !== null ? (a === 1 ? 'Alter: 1 Jahr' : `Alter: ${a} Jahre`) : voll ? 'Dieses Datum gibt es nicht. Bitte prüfen.' : ''; $$('.minor').forEach(e => e.hidden = !(a !== null && a < 18)); }
['tag', 'monat', 'jahr'].forEach(i => { f(i).addEventListener('input', () => { frisch(); if (i === 'tag' && f('tag').value.length === 2) f('monat').focus(); }); f(i).addEventListener('change', frisch); }); frisch();
fo.onsubmit = (e) => {
  e.preventDefault(); $$('.fehler', fo).forEach(x => x.remove()); $$('[aria-invalid]', fo).forEach(x => { x.removeAttribute('aria-invalid'); x.removeAttribute('aria-describedby'); }); let erst = null;
  const fehl = (el, t, wo = el.parentElement) => { const p = document.createElement('p'); p.className = 'fehler'; p.id = 'e-' + el.id; p.textContent = t; wo.append(p); el.setAttribute('aria-invalid', true); el.setAttribute('aria-describedby', p.id); erst ||= el; };
  $$('[data-p]', fo).forEach(el => { if (el.closest('[hidden]')) return; if (!el.value.trim()) fehl(el, el.tagName === 'SELECT' ? 'Bitte wählen.' : 'Bitte ausfüllen.'); else if (el.type === 'email' && !/^\S+@\S+\.\S{2,}$/.test(el.value)) fehl(el, 'Diese E-Mail-Adresse stimmt nicht.'); });
  if (!geboren()) fehl(f('tag'), 'Bitte ein gültiges Geburtsdatum eingeben.', f('tag').closest('fieldset')); if (!f('fja').checked && !f('fnein').checked) fehl(f('fja'), 'Bitte wählen.', $('#f-foto')); if (!f('ds').checked) fehl(f('ds'), 'Ohne Zustimmung geht es nicht.', f('ds').closest('div'));
  const m = $('#fmeld'); m.replaceChildren(); if (erst) { [...$$('[aria-invalid]', fo)][0].focus(); return; }
  m.className = 'meldung'; const a = document.createElement('h3'), b = document.createElement('p'); a.textContent = 'Alle Angaben sind vollständig.'; b.textContent = 'Das ist eine Vorschau, deshalb wurde nichts verschickt. Auf der fertigen Website geht deine Anmeldung direkt an den Verein.'; m.append(a, b); m.focus();
};

zeige(); start3d(); html.dataset.bereit = '1';
