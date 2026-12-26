// Chapter 3. Frequencies are in cycles per second unless labelled otherwise.
(() => {
  const {
    blue,
    red,
    teal,
    gray,
    ink,
    seq,
    sum,
    grid,
    num,
    tau,
    experiment,
    text,
    path,
    dot,
    axes,
    spectrum,
  } = Lab;
  const { sin, cos, PI, abs } = Math;
  const t = seq(128, (i) => i / 128),
    seconds = grid(0, 1, 6);
  experiment(
    'mixture',
    [
      ['Sveifluvídd við 9 Hz', 0, 1, 0.05, 0.45],
      [['Bylgja', 'Með rófi'], 0],
    ],
    (c, a, show) => {
      const y = t.map((x) => sin(tau * 3 * x) + a * sin(tau * 9 * x));
      axes(c, seconds, [-2, 0, 2], 'Merki', 'Tími [s]', show).series(t, y);
      if (show) {
        const f = seq(13);
        axes(c, grid(0, 12, 7), [0, 0.5, 1], 'Sveifluvídd', 'Tíðni [Hz]', 2).series(
          f,
          spectrum(y, f, 128).map((v) => v / 64),
          teal,
          'stem',
        );
      }
      return 'Lota = 1/3 s' + (show ? '\nYfirtónn: ' + num(a) + ' við 9 Hz' : '');
    },
  );

  function circle(c, x, y, r) {
    path(
      c,
      grid(0, tau).map((a) => [x + r * cos(a), y - r * sin(a)]),
      '#bfcdda',
      2,
    );
    path(
      c,
      [
        [x - r - 16, y],
        [x + r + 16, y],
      ],
      gray,
      1.5,
    );
    path(
      c,
      [
        [x, y - r - 16],
        [x, y + r + 16],
      ],
      gray,
      1.5,
    );
  }
  experiment('rotation', [['Horn [°]', 0, 360, 5, 60]], (c, degrees) => {
    const a = (degrees * PI) / 180,
      r = 116,
      x = 150,
      y = 170,
      px = x + r * cos(a),
      py = y - r * sin(a),
      end = 329 + degrees;
    circle(c, x, y, r);
    path(
      c,
      [
        [x, y],
        [px, py],
      ],
      blue,
      4,
    );
    path(
      c,
      [
        [px, py],
        [px, y],
      ],
      teal,
      3,
    );
    path(
      c,
      [
        [329, y],
        [689, y],
      ],
      gray,
      1.5,
    );
    path(
      c,
      [
        [329, y - r],
        [329, y + r],
      ],
      gray,
      1.5,
    );
    path(
      c,
      seq(361, (i) => [329 + i, y - r * sin((i * PI) / 180)]),
      blue,
      3,
    );
    path(
      c,
      [
        [px, py],
        [end, py],
      ],
      red,
      1.8,
      [6, 5],
    );
    dot(c, px, py, red, 6);
    dot(c, end, py, red, 6);
    text(c, x, 326, 'Tvinntalnaplanið');
    text(c, 509, 326, 'Sínus frá 0° til 360°');
    return 'cos θ = ' + num(cos(a), 3) + '\nsin θ = ' + num(sin(a), 3);
  });

  experiment('harmonics', [['Fjöldi liða', 1, 30, 1, 3]], (c, n) => {
    const x = grid(-1, 1, 1601);
    const p = axes(c, grid(-1, 1, 9), [-1.5, -1, -0.5, 0, 0.5, 1, 1.5], 'Summa', 'Tími [s]');
    p.series([-1, -0.5, -0.5, 0, 0, 0.5, 0.5, 1], [1, 1, -1, -1, 1, 1, -1, -1], gray, 'dash');
    const y = x.map((v) => (4 / PI) * sum(seq(n, (i) => sin((2 * i + 1) * tau * v) / (2 * i + 1))));
    p.series(x, y);
    return 'Hæsta tíðni: ' + (2 * n - 1) + ' Hz\nHágildi ≈ ' + num(Math.max(...y), 3);
  });

  experiment('aperture', [['Lengd T [s]', 0.25, 2, 0.25, 1]], (c, T) => {
    const p = axes(c, grid(-1.5, 1.5, 7), [0, 0.5, 1], 'Púls', 'Tími [s]', 1);
    p.series([-1.5, -T / 2, -T / 2, T / 2, T / 2, 1.5], [0, 0, 1, 1, 0, 0]);
    const f = grid(-6, 6, 901);
    const q = axes(c, grid(-6, 6, 7), [-0.5, 0, 0.5, 1], 'F / F(0)', 'Tíðni [Hz]', 2);
    q.series(
      f,
      f.map((v) => (v === 0 ? 1 : sin(PI * T * v) / (PI * T * v))),
      teal,
    );
    q.series([-1 / T, 1 / T], [0, 0], red, 'dots');
    return (
      'Fyrstu núllstöðvar: ±' + num(1 / T, 3) + ' Hz\nBreidd milli þeirra: ' + num(2 / T, 3) + ' Hz'
    );
  });

  experiment(
    'phasors',
    [
      ['Tíðnivísir k', 0, 7, 1, 2],
      ['Fjöldi sýna í summu', 1, 8, 1, 8],
    ],
    (c, k, n) => {
      const a = seq(8, (i) => cos((tau * 2 * i) / 8));
      const X = 536,
        Y = 172,
        r = 32;
      path(
        c,
        [
          [25, Y],
          [321, Y],
        ],
        gray,
      );
      path(
        c,
        [
          [X - 150, Y],
          [X + 150, Y],
        ],
        gray,
      );
      path(
        c,
        [
          [X, 28],
          [X, 315],
        ],
        gray,
      );
      text(c, 145, 22, 'Sýni');
      text(c, 695, Y + 22, 'Re');
      text(c, X + 22, 27, 'Im');
      let re = 0,
        im = 0;
      a.forEach((v, i) => {
        const x = 36 + i * 39,
          y = Y - 110 * v;
        path(
          c,
          [
            [x, Y],
            [x, y],
          ],
          i < n ? blue : gray,
          3,
        );
        dot(c, x, y, i < n ? blue : gray, 5);
        text(c, x, 310, i);
        if (i >= n) return;
        const u = X + re * r,
          w = Y - im * r;
        re += v * cos((tau * k * i) / 8);
        im -= v * sin((tau * k * i) / 8);
        path(
          c,
          [
            [u, w],
            [X + re * r, Y - im * r],
          ],
          teal,
          4,
        );
        dot(c, X + re * r, Y - im * r, teal);
      });
      dot(c, X + re * r, Y - im * r, red, 7);
      text(c, 536, 335, 'Hlutsumma');
      return 'Raunhluti: ' + num(re, 3) + '\nÞvertöluhluti: ' + num(im, 3);
    },
  );

  experiment(
    'phase',
    [
      ['Fasi [°]', -180, 180, 15, 45],
      ['Sveifluvídd', 0.5, 3, 0.5, 2],
    ],
    (c, d, a) => {
      const y = t.map((v) => a * cos(tau * 3 * v + (d * PI) / 180)),
        f = grid(-6, 6, 13);
      axes(c, seconds, [-3, 0, 3], 'Merki', 'Tími [s]', 1).series(t, y);
      axes(c, f, [0, 0.75, 1.5], '|X| / N', 'Tíðni [Hz]', 2).series(
        f,
        spectrum(y, f, 128).map((v) => v / 128),
        teal,
        'stem',
      );
      return 'Fasi við +3 Hz: ' + d + '°\nFasi við −3 Hz: ' + -d + '°';
    },
  );

  experiment(
    'impulse',
    [
      ['Sæti púlsins n', 0, 15, 1, 2],
      [['Púls', 'Fasti'], 0],
      [['Stærð', 'Fasi'], 0],
    ],
    (c, n, dc, phase) => {
      const x = seq(16),
        y = x.map((i) => (dc || i === n ? 1 : 0)),
        ticks = [0, 3, 6, 9, 12, 15];
      axes(c, ticks, [0, 0.5, 1], 'Merki', 'Sýni n', 1).series(x, y, blue, 'stem');
      const f = dc ? [0] : x;
      const q = axes(
        c,
        ticks,
        phase ? [-180, 0, 180] : dc ? [0, 8, 16] : [0, 0.5, 1],
        phase ? 'Fasi [°]' : '|X|',
        'Tíðnivísir k',
        2,
      );
      q.series(
        f,
        phase
          ? f.map((k) => ((((180 - (360 * n * k) / 16) % 360) + 360) % 360) - 180)
          : dc
            ? [16]
            : f.map(() => 1),
        teal,
        'stem',
      );
      return dc ? 'X₀ = 16' : '|Xₖ| = 1 fyrir öll k';
    },
  );

  experiment('alias', [['Sýnatökutíðni [Hz]', 14, 36, 1, 16]], (c, fs) => {
    const alias = abs(13 - fs * Math.round(13 / fs)),
      x = grid(0, 0.5, 801),
      s = seq(Math.floor(fs / 2) + 1, (i) => i / fs);
    const p = axes(c, grid(0, 0.5, 6), [-1, -0.5, 0, 0.5, 1], 'Kósínusbylgjur', 'Tími [s]');
    p.series(
      x,
      x.map((v) => cos(tau * 13 * v)),
      gray,
      'dash',
    );
    p.series(
      x,
      x.map((v) => cos(tau * alias * v)),
    );
    p.series(
      s,
      s.map((v) => cos(tau * 13 * v)),
      red,
      'dots',
      4,
    );
    return 'Nyquist-mörk: ' + num(fs / 2) + ' Hz\nLægsta tíðni: ' + alias + ' Hz';
  });

  experiment(
    'resolve',
    [
      ['Mælitími [s]', 1, 10, 1, 2],
      [['DFT', 'Núllfylling × 8'], 0],
    ],
    (c, T, pad) => {
      const fs = 32,
        N = T * fs,
        M = pad ? 8 : 1;
      const x = seq(N, (i) => cos((tau * 5 * i) / fs) + cos((tau * 5.4 * i) / fs));
      const f = grid(3, 7, 4 * T * M + 1),
        a = spectrum(x, f, fs).map((v) => (2 * v) / N);
      const p = axes(c, grid(3, 7, 9), [0, 0.5, 1, 1.5, 2], 'Sveifluvídd', 'Tíðni [Hz]');
      for (const v of [5, 5.4]) p.series([v, v], [0, 2], red, 'dash', 1.5);
      p.series(f, a, blue, pad ? 'line' : 'stem');
      return '1/T = ' + num(1 / T, 3) + ' Hz\nBil á neti: ' + num(1 / (M * T), 4) + ' Hz';
    },
  );

  experiment(
    'leakage',
    [
      ['Tíðni [Hz]', 4, 6, 0.1, 5.5],
      [['Kassagluggi', 'Hann-gluggi'], 0],
    ],
    (c, f, hann) => {
      const w = t.map((v) => (hann ? 0.5 - 0.5 * cos(tau * v) : 1));
      const y = t.map((v, i) => w[i] * cos(tau * f * v));
      axes(c, seconds, [-1, 0, 1], 'Gluggað merki', 'Tími [s]', 1).series(t, y);
      const freq = seq(17);
      const level = (v) => Math.max(-80, 20 * Math.log10((2 * v) / sum(w)));
      const db = spectrum(y, freq, 128).map(level);
      const fine = grid(0, 16, 513);
      const graph = axes(c, grid(0, 16, 9), [-80, -40, 0], 'Styrkur [dB]', 'Tíðni [Hz]', 2);
      graph.series(fine, spectrum(y, fine, 128).map(level), gray, 'line', 1.8);
      graph.series(freq, db, teal, 'dots', 3);
      return 'Hæsta gildi: ' + num(Math.max(...db), 1) + ' dB\nNeðri mörk myndar: −80 dB';
    },
  );
})();
