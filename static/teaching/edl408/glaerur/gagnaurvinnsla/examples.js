// All examples run locally. SVG keeps the graphs sharp when printed.
(() => {
  'use strict';

  const blue = '#174ea6', orange = '#b54417', teal = '#007d83';
  const range = n => Array.from({length: n}, (_, i) => i);
  const sum = a => a.reduce((x, y) => x + y, 0);
  const byId = id => document.getElementById(id);
  const line = (x, y, label, color = blue, style = 'line') => ({x, y, label, color, style});

  for (const button of document.querySelectorAll('.answer')) {
    button.setAttribute('aria-expanded', 'false');
    button.onclick = () => {
      const open = button.getAttribute('aria-expanded') === 'true';
      button.setAttribute('aria-expanded', String(!open));
      button.textContent = open ? 'Sýna svar' : 'Fela svar';
    };
  }

  function choices(id, draw, initial = 0) {
    const buttons = [...byId(id).children];
    function select(n) {
      buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === n)));
      draw(n);
    }
    buttons.forEach((button, i) => button.onclick = () => select(i));
    select(initial);
  }

  function plot(id, xlabel, ylabel, xticks, yticks, series) {
    const scale = (ticks, a, b) => v =>
      a + (v - ticks[0]) * (b - a) / (ticks.at(-1) - ticks[0]);
    const X = scale(xticks, 88, 1125);
    const Y = scale(yticks, 242, 41);
    const number = v => String(v).replace('.', ',').replace('-', '−');
    let svg = '';
    function text(x, y, value, anchor = 'middle') {
      svg += `<text x="${x}" y="${y}" text-anchor="${anchor}">${value}</text>`;
    }
    function segment(x1, y1, x2, y2, stroke, width = 1) {
      svg += `<line x1="${x1}" x2="${x2}" y1="${y1}" y2="${y2}" stroke="${stroke}" stroke-width="${width}"/>`;
    }
    text(10, 23, ylabel, 'start');
    text(607, 298, xlabel);
    for (const tick of xticks) {
      segment(X(tick), 41, X(tick), 242, '#dce2eb');
      text(X(tick), 267, number(tick));
    }
    for (const tick of yticks) {
      segment(88, Y(tick), 1125, Y(tick), tick === 0 ? '#8294ac' : '#dce2eb');
      text(75, Y(tick) + 7, number(tick), 'end');
    }
    let left = 1140;
    for (const {x, y, label, color, style} of series) {
      if (label) {
        text(left, 23, label, 'end');
        left -= 11.8 * label.length + 10;
        segment(left - 32, 16, left, 16, color, 4);
        left -= 64;
      }
      if (style === 'dots' || style === 'stems') {
        x.forEach((v, i) => {
          if (style === 'stems') segment(X(v), Y(0), X(v), Y(y[i]), color, 3);
          svg += `<circle cx="${X(v)}" cy="${Y(y[i])}" r="5" fill="${color}"/>`;
        });
      } else {
        const points = x.map((v, i) => X(v).toFixed(2) + ',' + Y(y[i]).toFixed(2));
        svg += `<polyline points="${points.join(' ')}" fill="none" stroke="${color}" stroke-width="${style === 'bold' ? 3.5 : 2}" stroke-linejoin="round"/>`;
      }
    }
    byId(id).innerHTML = svg;
  }

  // Verkefni 3. Keep the sample indices when zooming in.
  const raw = samples.raw;
  const time = range(raw.length).map(i => 20 * i / (raw.length - 1));
  const ticks = [0, 4, 8, 12, 16, 20];
  const levels = [-1, 0, 1, 2, 3, 4, 5, 6];
  plot('raw', 'Tími', 'Merki', ticks, levels, [line(time, raw)]);

  choices('point', n => {
    const s = [line([2, 5], [1, 7], 'Mælingar', blue, 'dots')];
    if (n) s.unshift(line([2, 5], [1, 7], 'Brúun', teal, 'bold'));
    if (n === 2) s.push(line([3], [3], 'Mat við 3 s', orange, 'dots'));
    plot('two', 'Tími [s]', 'Spenna [V]', range(7), [0, 1, 2, 3, 4, 5, 6, 7, 8], s);
  });

  // Verkefni 2. Both interpolation methods use the same noisy measurements.
  choices('method', n => {
    const {times, volts, grid, linear, cubic} = samples;
    const truth = grid.map(Math.sin);
    const residual = a => a.map((v, i) => v - truth[i]);
    const s = [];
    if (n < 4) s.push(line(grid, truth, 'sin(t)', '#65758b'));
    if (n === 1 || n >= 3) s.push(line(grid, n === 4 ? residual(linear) : linear, 'Línuleg', blue, 'bold'));
    if (n >= 2) s.push(line(grid, n === 4 ? residual(cubic) : cubic, 'Þriðja stigs', orange, 'bold'));
    if (n < 4) s.push(line(times, volts, 'Mælingar', teal, 'dots'));
    plot('interp', 'Tími [s]', n === 4 ? 'Frávik [V]' : 'Spenna [V]',
      [0, 5, 10, 15, 20, 25, 30, 35, 40], [-2, -1, 0, 1, 2], s);
  });

  const t = range(1000).map(i => i / 100);
  const g = t.map(v => v / 2);
  const wave = t.map(v => 2 * Math.sin(2 * Math.PI * v));
  const signal = t.map((_, i) => g[i] + wave[i]);
  const noisy = amplitude => signal.map((v, i) => v + amplitude * samples.noise[i]);
  const y = noisy(1);
  const drawVoltage = (id, s) =>
    plot(id, 'Tími [s]', 'Spenna [V]', range(11), [-4, -2, 0, 2, 4, 6, 8, 10], s);

  choices('order', n => {
    const sets = [y, samples.permutation.map(i => y[i]), [...y].sort((a,b) => a-b)];
    drawVoltage('shuffle', [line(t, sets[n])]);
  });

  choices('component', n => {
    const data = [g, wave, samples.noise, signal, y, noisy(2)];
    const labels = ['g', 's', 'ε', 'g + s', 'g + s + ε', 'g + s + 2ε'];
    drawVoltage('model', [line(t, data[n], labels[n])]);
  });

  // Start one sample early to keep the variance constant at the boundary.
  const white = samples.white.slice(1);
  const correlated = white.map((v, i) => (v + samples.white[i]) / Math.SQRT2);
  choices('case', n => {
    const rows = [white, white.map((v,i) => v + i / 60 - 2.5),
      white.map((v,i) => v * (0.15 + i / 150)), correlated];
    plot('process', 'Númer mælingar', 'Merki', [0, 50, 100, 150, 200, 250, 300],
      [-6, -4, -2, 0, 2, 4, 6], [line(range(300), rows[n])]);
  });

  const lags = range(13);
  function acf(values) {
    const mean = sum(values) / values.length;
    const z = values.map(v => v - mean);
    const norm = sum(z.map(v => v * v));
    return lags.map(k => sum(z.slice(k).map((v,i) => v * z[i])) / norm);
  }
  choices('acfChoice', n => {
    const s = [];
    const shift = n === 2 ? 0.07 : 0;
    if (n !== 1) s.push(line(lags.map(k => k - shift), acf(white), 'A', blue, 'stems'));
    if (n !== 0) s.push(line(lags.map(k => k + shift), acf(correlated), 'D', orange, 'stems'));
    plot('acf', 'Töf k', 'Eiginfylgni', lags, [-0.2, 0, 0.2, 0.4, 0.6, 0.8, 1], s);
  });

  choices('windowSize', n => {
    const m = [1, 5, 20, 100, 200][n];
    const indices = range(y.length - m + 1);
    const midpoints = indices.map(i => (t[i] + t[i + m - 1]) / 2);
    const average = indices.map(i => sum(y.slice(i, i + m)) / m);
    drawVoltage('smooth', [line(t, y, 'Mæling', '#91abce'),
      line(midpoints, average, 'Meðaltal', orange, 'bold')]);
  }, 2);

  choices('difference', n => {
    const diff = n % 2 === 1;
    const zoom = n >= 2;
    const data = diff ? raw.slice(1).map((v,i) => v - raw[i]) : raw;
    const x = zoom ? range(11).map(i => i + 306) : time.slice(0, data.length);
    const values = zoom ? x.map(i => data[i]) : data;
    const s = [line(x, values)];
    if (zoom) s.push(line(x, values, '', blue, 'dots'));
    plot('diff', zoom ? 'Vísir i' : 'Tími', diff ? 'y[i+1] − y[i]' : 'y[i]',
      zoom ? x : ticks, diff ? [-3, -2, -1, 0, 1, 2, 3] : levels, s);
  });
})();
