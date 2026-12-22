(function () {
  const d = document, root = d.documentElement, draw = TLScene.mount(d.getElementById('scene')), secs = [...d.querySelectorAll('section')], cues = d.getElementById('cues'), head = d.getElementById('head'), scrub = d.getElementById('scrub');
  const bars = secs.map(() => cues.appendChild(d.createElement('i')));
  const span = () => Math.max(1, root.scrollHeight - innerHeight);
  let tops = [], raf = 0, held = false;
  // each section's bar begins where the playhead is when that section reaches the middle of the screen
  function layout() {
    const s = span(); tops = secs.map((e, i) => (i ? Math.min(1, Math.max(0, (e.offsetTop - innerHeight * 0.55) / s)) : 0)); const my = root.dataset.lang === 'my' ? 0 : 1;
    bars.forEach((b, i) => { b.style.left = tops[i] * 100 + '%'; b.style.width = `calc(${((tops[i + 1] ?? 1) - tops[i]) * 100}% - 2px)`; b.textContent = secs[i].dataset.cue.split('|')[my]; }); paint();
  }
  function paint() {
    raf = 0; const t = Math.min(1, Math.max(0, scrollY / span())); draw(t);
    head.style.left = `calc(var(--edge) + (100% - 2 * var(--edge)) * ${t})`; if (!held) scrub.value = Math.round(t * 1000);
    let on = 0; tops.forEach((x, i) => { if (t >= x - 0.001) on = i; }); bars.forEach((b, i) => b.classList.toggle('on', i === on));
  }
  addEventListener('scroll', () => { raf = raf || requestAnimationFrame(paint); }, { passive: true });
  addEventListener('resize', layout); addEventListener('load', layout); if (d.fonts) d.fonts.ready.then(layout);
  scrub.addEventListener('input', () => { held = true; scrollTo(0, (scrub.value / 1000) * span()); }); scrub.addEventListener('change', () => { held = false; });
  d.getElementById('lang').addEventListener('click', () => { const l = root.dataset.lang === 'my' ? 'en' : 'my'; root.dataset.lang = root.lang = l; try { localStorage.setItem('tl_site_lang', l); } catch (e) { /* private window */ } layout(); });
  layout();
})();
