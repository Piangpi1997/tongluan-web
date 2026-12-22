// The film on the front page: hills from morning to night. t runs 0..1. Used by the page and by make_site_media.cjs.
(function (root) {
  const K = [ // sky top, sky low, far hill, middle hill, near hill, sun
    ['#ffd9a0', '#fff0cf', '#e9a66b', '#c4694a', '#6d2f3f', '#fff7df'],
    ['#7cc3d8', '#e4f3e6', '#7fb09a', '#4d8a72', '#23534c', '#fffbe8'],
    ['#7a2f56', '#ff9348', '#c4503f', '#7c2b41', '#3a1430', '#ffd07a'],
    ['#120d2b', '#3b2a5c', '#2f2550', '#1f183b', '#0f0b20', '#f3ecff'],
  ];
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, k) => { const x = hex(a), y = hex(b); return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * k)).join(',')})`; };
  const ridge = (seed, base, amp, step) => { let s = seed; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, p = []; for (let x = -200, i = 0; x <= 2000; x += step, i++) p.push([x, base - amp * (i % 2 ? 0.55 + r() * 0.45 : r() * 0.35)]); let d = `M-200 720V${p[0][1].toFixed(0)}`; for (let i = 1; i < p.length; i++) { const [x0, y0] = p[i - 1], [x1, y1] = p[i], m = (x0 + x1) / 2; d += `C${m} ${y0.toFixed(0)} ${m} ${y1.toFixed(0)} ${x1} ${y1.toFixed(0)}`; } return d + 'V720Z'; };
  const stars = Array.from({ length: 46 }, (_, i) => `<circle cx="${(i * 197) % 1280}" cy="${(i * 83) % 330}" r="${1 + (i % 3) * 0.7}"/>`).join('');
  const house = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-34 0V-26L0-52 34-26V0Z"/><path class="w" d="M-13-20h9v11h-9zM5-20h9v11H5z"/></g>`;
  function mount(svg) {
    svg.setAttribute('viewBox', '0 0 1280 720'); svg.setAttribute('preserveAspectRatio', 'xMidYMid slice');
    svg.innerHTML = `<defs><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop class="s0"/><stop class="s1" offset=".78"/></linearGradient></defs><rect width="1280" height="720" fill="url(#sk)"/><g class="st" fill="#fff">${stars}</g><circle class="sun" r="54"/><path class="h0" d="${ridge(11, 470, 190, 150)}"/><path class="h1" d="${ridge(29, 560, 170, 210)}"/><g class="h2"><path d="${ridge(53, 650, 120, 260)}"/>${house(560, 583, 1.15)}${house(655, 592, 0.85)}${house(1095, 566, 1)}</g>`;
    const q = (c) => svg.querySelector('.' + c);
    return (t) => {
      const p = Math.min(2.9999, Math.max(0, t) * 3), i = Math.floor(p), k = p - i, e = k * k * (3 - 2 * k), c = K[i].map((a, j) => mix(a, K[i + 1][j], e));
      q('s0').setAttribute('stop-color', c[0]); q('s1').setAttribute('stop-color', c[1]); ['h0', 'h1', 'h2'].forEach((n, j) => { q(n).setAttribute('fill', c[2 + j]); q(n).setAttribute('transform', `translate(${(-t * (60 + j * 90)).toFixed(1)} 0)`); });
      const night = Math.max(0, (t - 0.74) / 0.26), a = t < 0.78 ? t / 0.78 : (t - 0.78) / 0.5, moon = t >= 0.78;
      q('sun').setAttribute('fill', moon ? '#f3ecff' : c[5]); q('sun').setAttribute('r', moon ? 34 : 54); q('sun').setAttribute('cx', (moon ? 980 - a * 120 : 170 + a * 900).toFixed(1)); q('sun').setAttribute('cy', (moon ? 420 - a * 560 : 470 - Math.sin(Math.PI * Math.min(1, a * 0.98 + 0.02)) * 350 + a * a * 60).toFixed(1));
      q('st').setAttribute('opacity', night.toFixed(2)); svg.querySelectorAll('.w').forEach((w) => w.setAttribute('fill', mix('#3a1430', '#ffd07a', Math.min(1, Math.max(0, (t - 0.6) / 0.2)))));
    };
  }
  root.TLScene = { mount };
})(typeof window === 'undefined' ? globalThis : window);
