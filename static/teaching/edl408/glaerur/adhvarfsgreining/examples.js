// Chapter 2. All fits are recalculated when a control changes.
(() => {
  const { blue, teal, gray, red, grid, seq, num, tau, axes, experiment, sum } = Lab;
  const square = (x) => x * x;
  const error = (x, y, f) => sum(x.map((v, i) => square(y[i] - f(v))));
  function fitLine(x, y, w = x.map(() => 1)) {
    const mean = (a) => sum(a.map((v, i) => v * w[i])) / sum(w);
    const mx = mean(x),
      my = mean(y);
    const slope =
      mean(x.map((v, i) => (v - mx) * (y[i] - my))) / mean(x.map((v) => square(v - mx)));
    return (x) => my + slope * (x - mx);
  }

  experiment(
    'descent',
    [
      ['Skrefstuðull α', 0.05, 1.05, 0.05, 0.7],
      ['Fjöldi skrefa', 0, 6, 1, 3],
    ],
    (c, a, n) => {
      const f = (x) => square(x - 2),
        x = grid(-4, 8),
        steps = [5];
      for (let i = 0; i < n; i++) steps.push(steps[i] - 2 * a * (steps[i] - 2));
      const p = axes(c, [-4, -2, 0, 2, 4, 6, 8], [0, 9, 18, 27, 36], 'R(x)', 'x');
      p.series(x, x.map(f));
      p.series(steps, steps.map(f), red, 'dash');
      p.series(steps, steps.map(f), red, 'dots', 4);
      return 'x = ' + num(steps.at(-1), 3) + '   ·   R = ' + num(f(steps.at(-1)), 3);
    },
  );

  experiment('parabola', [['Stuðull a', 1.8, 2.8, 0.0025, 2.15]], (c, a) => {
    const x = [0, 1, 2, 3],
      y = [1.07, 3.9, 14.8, 26.8],
      t = grid(0, 3);
    const model = (b) => (v) => b * v * v + 1.9315 * v + 0.7215;
    const R = (b) => error(x, y, model(b));
    const p = axes(c, x, [0, 10, 20, 30, 40], 'Mælingar og líkan', 'x', 1);
    p.series(t, t.map(model(a)));
    p.series(x, y, red, 'dots', 4);
    const u = grid(1.8, 2.8);
    const q = axes(c, grid(1.8, 2.8, 6), [0, 10, 20, 30], 'Summa fervika', 'a', 2);
    q.series(u, u.map(R), teal);
    q.series([a], [R(a)], red, 'dots', 4);
    return 'R = ' + num(R(a), 4) + '\nb = 1,9315   ·   c = 0,7215';
  });

  experiment(
    'sensitivity',
    [
      ['Bil Δx', 0.01, 1, 0.01, 0.1],
      ['Hliðrun Δy', -0.05, 0.05, 0.005, 0.025],
    ],
    (c, dx, dy) => {
      const slope = 1 + dy / dx,
        x = [0, 1];
      const p = axes(c, grid(0, 1, 6), [-4, -2, 0, 2, 4, 6], 'Spá', 'x');
      p.series(x, x, blue);
      p.series(x, [0, slope], red);
      p.series([0, dx], [0, dx + dy], red, 'dots', 5);
      return 'Hallatala = ' + num(slope, 3) + '\nBreyting = ' + num(slope - 1, 3);
    },
  );

  experiment('weights', [['Óvissa síðasta punkts', 0.1, 3, 0.1, 1]], (c, s) => {
    const x = seq(6),
      y = [1, 2.2, 2.9, 4.1, 5, 8.5],
      sigma = x.map((i) => (i === 5 ? s : 0.3));
    const f = fitLine(x, y),
      g = fitLine(
        x,
        y,
        sigma.map((v) => 1 / (v * v)),
      );
    const p = axes(c, x, [0, 3, 6, 9, 12], 'Mæligildi', 'x');
    x.forEach((v, i) => p.series([v, v], [y[i] - sigma[i], y[i] + sigma[i]], gray, 'line', 4));
    p.series(x, x.map(f), blue, 'dash');
    p.series(x, x.map(g), red);
    p.series(x, y, teal, 'dots', 4);
    return 'Halli án vægis: ' + num(f(1) - f(0)) + '\nHalli með vægi: ' + num(g(1) - g(0));
  });

  experiment('residuals', [[['Lína', 'Fleygbogi'], 0]], (c, n) => {
    const x = grid(-3, 3, 17),
      y = x.map((v, i) => 4 + 2 * v + 0.35 * v * v + 0.22 * Math.sin(8 * i));
    const line = fitLine(x, y),
      quad = fitLine(x.map(square), y),
      f = n ? (v) => quad(v * v) + line(v) - line(0) : line;
    const p = axes(c, [-3, -2, -1, 0, 1, 2, 3], [0, 5, 10, 15], 'Mælingar og líkan', 'x', 1);
    const u = grid(-3, 3);
    p.series(u, u.map(f));
    p.series(x, y, red, 'dots');
    const q = axes(c, [-3, -2, -1, 0, 1, 2, 3], [-3, 0, 3], 'Leifar', 'x', 2);
    q.series(
      x,
      x.map((v, i) => y[i] - f(v)),
      teal,
      'stem',
    );
    return 'RMSE = ' + num(Math.sqrt(error(x, y, f) / x.length), 3);
  });

  experiment(
    'gaussian',
    [
      ['Hæð A', 0.5, 4, 0.1, 3],
      ['Breidd σ', 0.2, 2, 0.05, 1],
      ['Bakgrunnur b', 0, 1, 0.1, 0.4],
    ],
    (c, a, s, b) => {
      const x = grid(-5, 5),
        h = Math.sqrt(2 * Math.log(2)) * s;
      const p = axes(c, grid(-5, 5, 11), seq(6), 'Líkan', 'x');
      p.series(
        x,
        x.map((v) => b + a * Math.exp(-0.5 * square(v / s))),
      );
      const y = [b + a / 2, b + a / 2];
      p.series([-5, 5], y, gray, 'dash');
      p.series([-h, h], y, red, 'dots', 4);
      return 'Hálfgildisbreidd = ' + num(2 * h, 3) + '\nFWHM ≈ 2,355 σ';
    },
  );

  experiment('minima', [['Tíðni f [Hz]', 1, 5, 0.01, 2.38]], (c, f) => {
    const x = seq(100, (i) => i / 50),
      model = (b) => (v) => Math.sin(tau * b * v),
      y = x.map(model(3));
    const R = (b) => error(x, y, model(b));
    const p = axes(c, grid(0, 2, 5), [-1, 0, 1], 'Mæling og líkan', 'Tími [s]', 1);
    p.series(x, y);
    p.series(x, x.map(model(f)), red, 'dash');
    const q = axes(
        c,
        seq(5, (i) => i + 1),
        [0, 70, 140],
        'Summa fervika',
        'Tíðni [Hz]',
        2,
      ),
      u = grid(1, 5);
    q.series(u, u.map(R), teal);
    q.series([f], [R(f)], red, 'dots', 4);
    return 'R = ' + num(R(f), 3);
  });
})();
