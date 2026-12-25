(function () {
  const d = document, root = d.documentElement, $ = (i) => d.getElementById(i), studio = $('studio'), screen = $('screen'), cap = $('cap').firstElementChild, mask = $('mask'), scrub = $('scrub'), head = $('head'), cues = $('cues'), glow = $('glow').children;
  const LEN = 16, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // English and Zomi lines are from the app's Tedim Zomi phrasebook
  const LINES = [[0.03, 0.2, { en: 'Good morning.', my: 'မင်္ဂလာနံနက်ခင်းပါ', zo: 'Zingsang pha.' }], [0.26, 0.5, { en: 'My village is in Tedim.', my: 'ကျွန်တော့်ရွာက တီးတိန်မှာပါ', zo: 'Ka khua Tedim ah a om hi.' }], [0.57, 0.74, { en: 'Good evening.', my: 'မင်္ဂလာညနေခင်းပါ', zo: 'Nitak pha.' }], [0.8, 0.98, { en: 'I will go home now.', my: 'အိမ်ပြန်တော့မယ်', zo: 'Ciah ta ning.' }]];
  const draw = TLScene.mount($('film')); $('strip').style.background = TLScene.strip('90deg');
  const bars = LINES.map(([a, b]) => { const i = cues.appendChild(d.createElement('i')); i.style.left = a * 100 + '%'; i.style.width = (b - a) * 100 + '%'; return i; });
  let t = still ? 0.62 : 0.05, on = false, want = !still, seen = true, last = 0, sub = 'my', blur = false, tall = false, pan = 0, tint = 0, shown = '';
  const press = (g, v) => g.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.v === v));
  // a dimmed orange turns brown, so the light on the page leans to rose
  const warm = (c) => { const [r, g, b] = c.match(/\d+/g).map(Number); return `rgb(${Math.round(r * 0.62 + 222 * 0.38)},${Math.round(g * 0.55 + 40 * 0.45)},${Math.round(b * 0.6 + 150 * 0.4)})`; };
  function paint() {
    const s = draw(t, pan), k = LINES.findIndex(([a, b]) => t >= a && t < b), text = k < 0 ? '' : LINES[k][2][sub];
    if (text !== shown) { cap.textContent = shown = text; cap.lang = sub === 'zo' ? 'ctd' : sub; bars.forEach((b, i) => b.classList.toggle('now', i === k)); }
    if (k >= 0) cap.style.setProperty('--p', Math.min(104, ((t - LINES[k][0]) / (LINES[k][1] - LINES[k][0])) * 135 - 4).toFixed(1));
    head.style.left = t * 100 + '%';
    if (blur) { const w = screen.clientWidth, h = screen.clientHeight, z = Math.max(w / 1280, h / 720), r = s.r * z * 1.45; mask.style.width = mask.style.height = 2 * r + 'px'; mask.style.transform = `translate(${((s.x - 640) * z + w / 2 - r).toFixed(1)}px,${((s.y - 360) * z + h / 2 - r).toFixed(1)}px)`; }
    const n = Math.round(t * 60); if (n !== tint) { tint = n; glow[0].style.backgroundColor = warm(s.low); glow[1].style.backgroundColor = warm(s.top); }
  }
  function tick(now) {
    if (!on) return; const dt = Math.min(0.1, (now - last) / 1000); last = now; t = (t + (want ? dt / LEN : 0)) % 1; const goal = tall ? 1 : 0; pan += (goal - pan) * Math.min(1, dt * 7); if (Math.abs(goal - pan) < 0.002) pan = goal;
    if (d.activeElement !== scrub || want) scrub.value = Math.round(t * 1000); paint(); if (want || pan !== goal) requestAnimationFrame(tick); else on = false;
  }
  function run() { studio.classList.toggle('on', want); if (on || !seen || d.hidden) return; on = true; last = performance.now(); requestAnimationFrame(tick); }
  $('play').addEventListener('click', () => { want = !want; run(); });
  scrub.addEventListener('input', () => { want = false; t = Math.min(0.999, scrub.value / 1000); studio.classList.remove('on'); paint(); });
  const setSub = (v) => { sub = v; press($('sub'), v); bars.forEach((b, i) => { b.textContent = LINES[i][2][v]; }); shown = ''; paint(); };
  $('sub').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) setSub(b.dataset.v); });
  $('blur').addEventListener('click', (e) => { blur = !blur; e.currentTarget.setAttribute('aria-pressed', blur); mask.hidden = !blur; paint(); });
  $('tall').addEventListener('click', (e) => { tall = !tall; e.currentTarget.setAttribute('aria-pressed', tall); studio.classList.toggle('tall', tall); if (still) { pan = tall ? 1 : 0; paint(); } else run(); });
  screen.addEventListener('transitionend', paint); addEventListener('resize', paint);
  // the page's language: both names are shown and the one in use is filled
  const setLang = (v, keep) => { root.dataset.lang = root.lang = v; press($('lang'), v); if (keep) try { localStorage.setItem('tl_site_lang', v); } catch (e) { /* private window */ } };
  $('lang').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) setLang(b.dataset.v, true); });
  let apk = null, dev = '';
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1);
  const setDev = (v) => { dev = v; press($('dev'), v); d.querySelectorAll('[data-dev]').forEach((o) => { o.hidden = o.dataset.dev !== v || ('apkBox' in o.dataset && !apk); }); };
  $('dev').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) setDev(b.dataset.v); });
  setDev(ios ? 'ios' : /Android/.test(navigator.userAgent) ? 'and' : 'pc');
  // the Android button points at the newest release on GitHub that really holds an APK (a release may be published before its file is added)
  fetch('https://api.github.com/repos/Piangpi1997/tongluan-web/releases?per_page=10', { headers: { accept: 'application/vnd.github+json' } }).then((r) => (r.ok ? r.json() : null)).then((list) => {
    const file = (o) => (o.assets || []).find((x) => /\.apk$/i.test(x.name) && x.state === 'uploaded' && x.browser_download_url.startsWith('https://github.com/Piangpi1997/tongluan-web/releases/download/'));
    const r = (Array.isArray(list) ? list : []).find((o) => !o.draft && !o.prerelease && file(o)), a = r && file(r); if (!a) return;
    apk = a; const v = (/(\d+(?:\.\d+)+)/.exec(a.name) || /(\d+(?:\.\d+)+)/.exec(r.tag_name) || [])[1];
    d.querySelectorAll('[data-apk]').forEach((b) => { b.href = a.browser_download_url; b.querySelector('small').textContent = `${v ? v + ', ' : ''}${Math.round(a.size / 1048576)} MB`; b.hidden = ios && b.classList.contains('not-ios'); }); setDev(dev);
  }).catch(() => { /* offline or busy: the browser app is still there */ });
  // the dot on the keyframe curve
  const path = $('kpath'), dot = $('kdot'), long = path.getTotalLength(); let kd = false; const put = (k) => { const p = path.getPointAtLength(long * k); dot.setAttribute('cx', p.x); dot.setAttribute('cy', p.y); }; put(0.62);
  const kt = (n) => { if (!kd) return; const c = (n / 3200) % 1.25, k = Math.min(1, c); put(k * k * (3 - 2 * k)); requestAnimationFrame(kt); };
  const dock = $('dock'), gos = [...d.querySelectorAll('main .go')], view = new Set(gos);
  new IntersectionObserver((es) => { es.forEach((e) => (e.isIntersecting ? view.add(e.target) : view.delete(e.target))); dock.classList.toggle('up', !view.size); }).observe(gos[0]);
  const io = new IntersectionObserver((es) => { es.forEach((e) => (e.isIntersecting ? view.add(e.target) : view.delete(e.target))); dock.classList.toggle('up', !view.size); }); io.observe(gos[1]);
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) run(); else on = false; }).observe(studio);
  if (!still) new IntersectionObserver(([e]) => { const was = kd; kd = e.isIntersecting; if (kd && !was) requestAnimationFrame(kt); }).observe(path);
  d.addEventListener('visibilitychange', () => { if (d.hidden) on = false; else run(); });
  setLang(root.dataset.lang); setSub('my'); run();
})();
