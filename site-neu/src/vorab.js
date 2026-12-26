// Läuft vor dem ersten Bild: entscheidet, ob der Einstieg gezeigt wird.
(() => { const h = document.documentElement; h.classList.add('js');
  let gl = false; try { const c = document.createElement('canvas'); gl = !!c.getContext('webgl2'); } catch {}
  h.dataset.gl = gl && !/[?&]ohne3d/.test(location.search) ? '1' : '';
  if (h.dataset.gl && (!location.hash || location.hash === '#start') && !matchMedia('(prefers-reduced-motion: reduce)').matches) h.classList.add('intro'); })();
