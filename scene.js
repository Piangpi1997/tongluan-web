// The front page's own film: hills from morning to night. draw(t, pan) with t 0..1 returns the sun's place and the sky's colours.
(function (root) {
  const K = [ // sky top, sky low, far hill, middle hill, near hill, sun
    ['#f7a35c', '#ffe3b0', '#d98a62', '#a8503f', '#4a1f34', '#fff6dc'],
    ['#4aa3c9', '#d6f0e6', '#74ab9c', '#3f7f70', '#173f42', '#fffbe8'],
    ['#4b1f55', '#ff8a45', '#b8434c', '#6b2342', '#260d29', '#ffd38a'],
    ['#0b0824', '#3a2a66', '#2c2352', '#1b1438', '#0b0719', '#f3ecff'],
  ];
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, k) => { const x = hex(a), y = hex(b); return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * k)).join(',')})`; };
  const ridge = (seed, base, amp, step) => { let s = seed; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, p = []; for (let x = -700, i = 0; x <= 2300; x += step, i++) p.push([x, base - amp * (i % 2 ? 0.55 + r() * 0.45 : r() * 0.35)]); let d = `M-700 740V${p[0][1].toFixed(0)}`; for (let i = 1; i < p.length; i++) { const [x0, y0] = p[i - 1], [x1, y1] = p[i], m = (x0 + x1) / 2; d += `C${m} ${y0.toFixed(0)} ${m} ${y1.toFixed(0)} ${x1} ${y1.toFixed(0)}`; } return [d + 'V740Z', (x) => { for (let i = 1; i < p.length; i++) if (x <= p[i][0]) { const k = (x - p[i - 1][0]) / step, e = k * k * (3 - 2 * k); return p[i - 1][1] + (p[i][1] - p[i - 1][1]) * e; } return base; }]; };
  const stars = Array.from({ length: 90 }, (_, i) => `<circle cx="${((i * 197) % 2200) - 460}" cy="${(i * 83) % 380}" r="${0.9 + (i % 3) * 0.7}"/>`).join('');
  const house = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-34 34V-26L0-52 34-26V34Z"/><path class="w" d="M-14-20h10v12h-10zM5-20h10v12H5z"/></g>`;
  let uid = 0;
  function mount(svg) {
    const u = 'tl' + ++uid, [f0] = ridge(11, 470, 200, 150), [f1] = ridge(29, 570, 170, 210), [f2, at] = ridge(53, 660, 130, 260);
    svg.setAttribute('viewBox', '0 0 1280 720'); svg.setAttribute('preserveAspectRatio', 'xMidYMid slice');
    svg.innerHTML = `<defs><linearGradient id="${u}s" x1="0" y1="0" x2="0" y2="1"><stop class="s0"/><stop class="s1" offset=".72"/></linearGradient><radialGradient id="${u}g"><stop class="g0" stop-opacity=".75"/><stop class="g0" offset=".35" stop-opacity=".22"/><stop class="g0" offset="1" stop-opacity="0"/></radialGradient><linearGradient id="${u}m" x1="0" y1="0" x2="0" y2="1"><stop class="s1" stop-opacity="0"/><stop class="s1" offset="1" stop-opacity=".5"/></linearGradient></defs><rect x="-700" width="3000" height="720" fill="url(#${u}s)"/><g class="st" fill="#fff">${stars}</g><circle class="halo" r="330" fill="url(#${u}g)"/><circle class="sun" r="50"/><path class="h0" d="${f0}"/><rect x="-700" y="330" width="3000" height="230" fill="url(#${u}m)"/><path class="h1" d="${f1}"/><rect x="-700" y="450" width="3000" height="210" fill="url(#${u}m)" opacity=".55"/><g class="h2"><path d="${f2}"/>${[[330, 1], [560, 1.15], [668, 0.8], [1105, 1], [1330, 0.85]].map(([x, s]) => house(x, at(x) - 4, s)).join('')}</g>`;
    const all = (c) => [...svg.querySelectorAll('.' + c)], q = (c) => svg.querySelector('.' + c), s0 = all('s0'), s1 = all('s1'), g0 = all('g0'), w = all('w'), H = ['h0', 'h1', 'h2'].map(q), sun = q('sun'), halo = q('halo'), st = q('st');
    return (t, follow = 0) => {
      const p = Math.min(2.9999, Math.max(0, t) * 3), i = Math.floor(p), k = p - i, e = k * k * (3 - 2 * k), c = K[i].map((a, j) => mix(a, K[i + 1][j], e));
      s0.forEach((n) => n.setAttribute('stop-color', c[0])); s1.forEach((n) => n.setAttribute('stop-color', c[1])); g0.forEach((n) => n.setAttribute('stop-color', c[5]));
      H.forEach((n, j) => { n.setAttribute('fill', c[2 + j]); n.setAttribute('transform', `translate(${(-t * (60 + j * 90)).toFixed(1)} 0)`); });
      const moon = t >= 0.8, a = moon ? (t - 0.8) / 0.2 : t / 0.8, x = moon ? 1010 - a * 130 : 190 + a * 860, y = moon ? 430 - a * 260 : 440 - Math.sin(Math.PI * (0.08 + a * 0.92)) * 300 + a * a * 70;
      for (const n of [sun, halo]) { n.setAttribute('cx', x.toFixed(1)); n.setAttribute('cy', y.toFixed(1)); } sun.setAttribute('fill', c[5]); sun.setAttribute('r', moon ? 34 : 50); halo.setAttribute('opacity', moon ? 0.5 : 1);
      st.setAttribute('opacity', Math.max(0, (t - 0.72) / 0.28).toFixed(2)); w.forEach((n) => n.setAttribute('fill', mix('#1a0a1e', '#ffd07a', Math.min(1, Math.max(0, (t - 0.55) / 0.2)))));
      const pan = follow * (x - 640); svg.setAttribute('viewBox', `${pan.toFixed(1)} 0 1280 720`); return { x: x - pan, y, r: moon ? 34 : 50, top: c[0], low: c[1] };
    };
  }
  const strip = (dir) => `linear-gradient(${dir},${K.map((c) => c[1]).join(',')})`;
  root.TLScene = { mount, strip };
})(window);
