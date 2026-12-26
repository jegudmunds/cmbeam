// Chapter 4. Direct sums are short enough to recompute at each slider position.
(() => {
  const { blue, red, teal, gray, seq, sum, grid, num, tau, experiment, axes, spectrum } = Lab;
  const { cos, sin, exp, PI } = Math;
  const x = [1, 3, 2, 1],
    h = [1, 2, -1];
  function convolve(a, b) {
    return seq(a.length + b.length - 1, (n) => sum(a.map((v, i) => v * (b[n - i] ?? 0))));
  }
  const full = convolve(x, h);

  experiment(
    'response',
    [
      ['Bil milli púlsa', 1, 12, 1, 6],
      ['Tímastuðull', 1, 6, 0.5, 3],
    ],
    (c, gap, tau) => {
      const t = grid(0, 24, 481);
      const pulse = (v) => (v < 0 ? 0 : exp(-v / tau));
      const p = axes(c, grid(0, 24, 7), [0, 0.5, 1, 1.5, 2], 'Styrkur', 'Tími [s]');
      p.series([2, 2 + gap], [1, 1], blue, 'stem', 4);
      p.series(
        t,
        t.map((v) => pulse(v - 2) + pulse(v - 2 - gap)),
        red,
      );
      return 'Hámark eftir seinni púls: ' + num(1 + pulse(gap), 3);
    },
  );

  experiment('slideSum', [['Úttaksvísir n', 0, 5, 1, 2]], (c, n) => {
    const k = seq(8, (i) => i - 2),
      p = axes(c, k, [-1, 0, 1, 2, 3], 'Blátt: x[k]     Grænt: h[n−k]', 'k', 1);
    p.series(
      k.map((i) => i - 0.045),
      k.map((i) => x[i] ?? 0),
      blue,
      'stem',
    );
    p.series(
      k.map((i) => i + 0.045),
      k.map((i) => h[n - i] ?? 0),
      teal,
      'stem',
    );
    const q = axes(c, seq(6), [-2, 0, 4, 8], 'Földun', 'n', 2);
    q.series(seq(6), full, gray, 'stem');
    q.series([n], [full[n]], red, 'stem', 4);
    const terms = x.map((v, i) => v * (h[n - i] ?? 0)).map((v) => (v < 0 ? '(' + num(v) + ')' : v));
    return terms.join(' + ') + ' = ' + full[n];
  });

  experiment('boundaries', [[['full', 'same', 'valid'], 1]], (c, n) => {
    const vals = convolve(
        seq(9, () => 1),
        seq(5, () => 0.2),
      ),
      i = seq(vals.length);
    const p = axes(
      c,
      i,
      [0, 0.25, 0.5, 0.75, 1],
      'Hlaupandi meðaltal (N = 9, M = 5)',
      'Vísir í full',
    );
    p.series(i, vals, '#bccbdd', 'stem');
    const keep = i.filter((k) => k >= 2 * n && k < vals.length - 2 * n);
    p.series(
      keep,
      keep.map((k) => vals[k]),
      blue,
      'stem',
      4,
    );
    return keep.length + ' gildi\nFyrsta gildi: ' + num(vals[keep[0]]);
  });

  experiment(
    'overlap',
    [
      ['Hliðrun t', -3, 3, 0.05, 0.75],
      ['Breidd kassanna', 0.5, 3, 0.5, 2],
    ],
    (c, t, b) => {
      const q = axes(c, grid(-5, 5, 11), [0, 0.5, 1], 'Kassar', 'τ', 1),
        r = b / 2;
      const area = (v) => Math.max(0, b - Math.abs(v));
      c.fillStyle = '#b7e7df';
      c.fillRect(q.X(Math.max(-r, t - r)), q.Y(1), q.X(area(t)) - q.X(0), q.Y(0) - q.Y(1));
      [0, t].forEach((z, i) =>
        q.series(
          [-5, z - r, z - r, z + r, z + r, 5],
          [0, 0, 1, 1, 0, 0],
          i ? red : blue,
          i ? 'dash' : 'line',
          3,
        ),
      );
      const p = axes(c, grid(-3, 3, 7), [0, 1, 2, 3], 'Flatarmál', 't', 2);
      const u = grid(-3, 3, 601);
      p.series(u, u.map(area), teal);
      p.series([t], [area(t)], red, 'dots', 5);
      return 'Flatarmál = ' + num(area(t)) + '\nHámark = ' + num(b);
    },
  );

  experiment('wrap', [['Lengd L', 4, 8, 1, 4]], (c, L) => {
    const circular = seq(L, () => 0);
    full.forEach((v, i) => (circular[i % L] += v));
    axes(c, seq(8), [-2, 0, 4, 8], 'Bein földun', 'n', 1).series(
      seq(full.length),
      full,
      blue,
      'stem',
    );
    axes(c, seq(8), [-2, 0, 4, 8], 'Hringföldun', 'n', 2).series(seq(L), circular, red, 'stem');
    return (
      'Úttak: [' +
      circular.join(', ') +
      ']\n' +
      (L >= 6 ? 'Engin skörun' : 'Endinn leggst við byrjunina')
    );
  });

  experiment('decay', [['Tímastuðull [s]', 0.1, 3, 0.1, 0.5]], (c, m) => {
    const t = grid(0, 8, 801),
      input = t.map((v) => exp(-v));
    const y = t.map((v) => (m === 1 ? v * exp(-v) : (exp(-v) - exp(-v / m)) / (1 - m)));
    const p = axes(c, seq(9), [0, 0.25, 0.5, 0.75, 1], 'Styrkur', 'Tími [s]');
    p.series(t, input);
    p.series(t, y, red, 'line', 3.5);
    const a = Math.max(...y),
      tp = t[y.indexOf(a)];
    p.series([tp], [a], red, 'dots', 4);
    return 'Hámark ≈ ' + num(a, 3) + '\nTími við hámark ≈ ' + num(tp) + ' s';
  });

  const seconds = grid(0, 1, 6),
    t = grid(0, 1, 1001);
  experiment(
    'derivative',
    [
      ['Tíðni [Hz]', 2, 40, 1, 20],
      ['Sveifluvídd', 0, 0.1, 0.01, 0.05],
    ],
    (c, f, a) => {
      const y = t.map((v) => sin(tau * v) + a * sin(tau * f * v));
      const dy = t.map((v) => tau * (cos(tau * v) + a * f * cos(tau * f * v)));
      axes(c, seconds, [-1.2, 0, 1.2], 'Merki', 'Tími [s]', 1).series(t, y);
      axes(c, seconds, [-32, 0, 32], 'Afleiða', 'Tími [s]', 2).series(t, dy, red);
      return 'Hlutfall sveifluvídda í afleiðu: ' + num(f * a);
    },
  );

  experiment('energy', [['Efri mörk [Hz]', 0, 12, 1, 12]], (c, k) => {
    const f = [2, 6, 10],
      a = [1, 0.7, 0.4].map((v, i) => (f[i] <= k ? v : 0)),
      t = seq(128, (i) => i / 128);
    const y = t.map((v) => sum(f.map((u, i) => a[i] * sin(tau * u * v))));
    const power = a.map((v) => (v * v) / 2);
    axes(c, seconds, [-2.5, 0, 2.5], 'Síað merki', 'Tími [s]', 1).series(t, y);
    axes(c, grid(0, 12, 7), [0, 0.25, 0.5], 'Meðalkvaðrat', 'Tíðni [Hz]', 2).series(
      f,
      power,
      teal,
      'stem',
      4,
    );
    return (
      'Í tímarúmi: ' +
      num(sum(y.map((v) => v * v)) / 128, 3) +
      '\nÍ tíðnirúmi: ' +
      num(sum(power), 3)
    );
  });

  experiment(
    'tukey',
    [
      ['Hlutfall α', 0, 1, 0.05, 0.5],
      ['Lengd M', 11, 71, 2, 51],
    ],
    (c, a, M) => {
      const n = seq(M);
      const w = n.map((i) => {
        const d = Math.min(i, M - 1 - i) / (M - 1);
        return d >= a / 2 ? 1 : (1 - cos((tau * d) / a)) / 2;
      });
      const f = grid(0, 50, 801),
        db = spectrum(w, f, 100).map((v) => Math.max(-80, 20 * Math.log10(v / sum(w))));
      axes(c, grid(0, M - 1, 6), [0, 0.5, 1], 'Gluggi', 'Sýni n', 1).series(n, w);
      axes(c, grid(0, 50, 6), [-80, -40, 0], 'Tíðnisvörun [dB]', 'Tíðni [Hz]', 2).series(
        f,
        db,
        teal,
        'line',
        2,
      );
      return 'Við 10 Hz: ' + num(db[160], 1) + ' dB\nNeðri mörk myndar: −80 dB';
    },
  );

  experiment(
    'filters',
    [
      [['Lág', 'Há', 'Band'], 0],
      ['Neðri mörk [Hz]', 0, 5, 1, 3],
      ['Efri mörk [Hz]', 6, 20, 1, 9],
    ],
    (c, n, lo, hi) => {
      const f = [1, 5, 16],
        amp = [1, 0.8, 0.5];
      const keep = f.filter((v) => (n === 0 ? v <= hi : n === 1 ? v >= lo : v >= lo && v <= hi));
      const signal = (frequencies) =>
        t.map((v) => sum(frequencies.map((u) => amp[f.indexOf(u)] * sin(tau * u * v))));
      const p = axes(c, seconds, [-2.5, -1.25, 0, 1.25, 2.5], 'Merki', 'Tími [s]');
      p.series(t, signal(f), blue, 'dash');
      p.series(t, signal(keep), red, 'line', 3.5);
      return 'Eftir síun: ' + keep.join(', ') + ' Hz';
    },
  );
})();
