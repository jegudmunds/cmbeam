// Reusable plotting and classroom controls. Each chapter supplies its own data and equations.
const Lab = (() => {
  'use strict';
  const blue = '#174ea6',
    red = '#be4720',
    teal = '#007c83',
    gray = '#8194ae',
    ink = '#17233b';
  const seq = (n, f = (i) => i) => Array.from({ length: n }, (_, i) => f(i));
  const sum = (a) => a.reduce((x, y) => x + y, 0);
  const grid = (a, b, n = 401) => seq(n, (i) => a + ((b - a) * i) / (n - 1));
  const num = (x, d = 2) => Number(x.toFixed(d)).toString().replace('.', ',').replace('-', '−');
  const tau = 2 * Math.PI;

  // Pacing is visible in the overview only, leaving the projected slide unchanged.
  const cards = document.querySelectorAll('.overview-item span');
  document.querySelectorAll('.slide').forEach((slide, i) => {
    if (slide.dataset.time) cards[i].textContent += ' · ' + slide.dataset.time + ' mín.';
  });
  for (const b of document.querySelectorAll('.answer')) {
    b.onclick = () => {
      const open = b.getAttribute('aria-expanded') === 'true';
      b.setAttribute('aria-expanded', String(!open));
      b.textContent = open ? 'Sýna svar' : 'Fela svar';
    };
  }

  // Each specification is [label, min, max, step, initial] or [button labels, initial].
  function experiment(id, specs, render) {
    const group = document.getElementById(id);
    const ctx = group.querySelector('canvas').getContext('2d');
    ctx.scale(2, 2);
    const knobs = group.querySelector('.knobs');
    const state = specs.map((a) => a.at(-1));
    const refresh = [];
    function update() {
      refresh.forEach((f) => f());
      ctx.fillStyle = 'white';
      ctx.fillRect(0, 0, 728, 352);
      group.querySelector('output').textContent = render(ctx, ...state);
    }
    specs.forEach(([label, min, max, step, value], i) => {
      if (Array.isArray(label)) {
        const row = document.createElement('div');
        row.className = 'options';
        label.forEach((name, j) => {
          const b = document.createElement('button');
          b.className = 'nav-button';
          b.textContent = name;
          b.onclick = () => {
            state[i] = j;
            update();
          };
          refresh.push(() => b.setAttribute('aria-pressed', String(state[i] === j)));
          row.append(b);
        });
        knobs.append(row);
      } else {
        const title = document.createElement('label'),
          input = document.createElement('input');
        const readout = document.createElement('strong');
        Object.assign(input, { type: 'range', id: id + '-' + i, min, max, step, value });
        input.defaultValue = String(value);
        title.htmlFor = input.id;
        title.append(label, readout);
        input.oninput = () => {
          state[i] = Number(input.value);
          update();
        };
        input.onchange = () => {
          if (input.matches(':focus:not(:focus-visible)')) input.blur();
        };
        refresh.push(() => (readout.textContent = num(state[i], 4)));
        knobs.append(title, input);
      }
    });
    update();
  }
  function text(c, x, y, str, color = ink, align = 'center', size = 18) {
    c.fillStyle = color;
    c.textAlign = align;
    c.textBaseline = 'middle';
    c.font = '500 ' + size + 'px system-ui';
    c.fillText(str, x, y);
  }
  function path(c, pts, color, width = 2, dash = []) {
    c.beginPath();
    pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.strokeStyle = color;
    c.lineWidth = width;
    c.setLineDash(dash);
    c.stroke();
    c.setLineDash([]);
  }
  function dot(c, x, y, color, r = 4.5) {
    c.fillStyle = color;
    c.beginPath();
    c.arc(x, y, r, 0, tau);
    c.fill();
  }
  // Axis limits are the first and last tick. Each panel can render lines, points and stems.
  function axes(c, xt, yt, yl, xl, slot = 0) {
    const top = slot === 2 ? 205 : 31,
      bottom = slot === 1 ? 140 : 314,
      left = 65,
      right = 705;
    const X = (x) => left + ((right - left) * (x - xt[0])) / (xt.at(-1) - xt[0]);
    const Y = (y) => bottom - ((bottom - top) * (y - yt[0])) / (yt.at(-1) - yt[0]);
    for (const x of xt) {
      path(
        c,
        [
          [X(x), top],
          [X(x), bottom],
        ],
        '#dce2eb',
        1,
      );
      text(c, X(x), bottom + 18, num(x, 3), ink, 'center', 16);
    }
    for (const y of yt) {
      path(
        c,
        [
          [left, Y(y)],
          [right, Y(y)],
        ],
        y === 0 ? '#9aabc2' : '#dce2eb',
        1,
      );
      text(c, left - 9, Y(y), num(y, 3), ink, 'right', 16);
    }
    text(c, left, top - 18, yl, ink, 'left', 18);
    text(c, right, top - 18, xl, '#46566e', 'right', 17);
    function series(x, y, color = blue, style = 'line', w = 2.6) {
      const pts = x.map((v, i) => [X(v), Y(y[i])]);
      c.save();
      c.beginPath();
      c.rect(left - 5, top - 6, right - left + 10, bottom - top + 12);
      c.clip();
      if (style === 'line' || style === 'dash')
        path(c, pts, color, w, style === 'dash' ? [7, 6] : []);
      else
        pts.forEach(([a, b]) => {
          if (style === 'stem')
            path(
              c,
              [
                [a, Y(0)],
                [a, b],
              ],
              color,
              w,
            );
          dot(c, a, b, color, w + 1.5);
        });
      c.restore();
    }
    return { series, X, Y };
  }
  // Complex projections at arbitrary frequencies, with no implicit scaling.
  function spectrum(samples, frequencies, fs) {
    return frequencies.map((f) => {
      let re = 0,
        im = 0;
      samples.forEach((v, i) => {
        const a = (tau * f * i) / fs;
        re += v * Math.cos(a);
        im -= v * Math.sin(a);
      });
      return Math.hypot(re, im);
    });
  }
  return {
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
  };
})();

// The cover has no equations. Load the math fonts used by the hidden slides
// before opening the print dialog, even when printing from the cover.
const lectureFonts = window.MathJax.startup.promise.then(async () => {
  const fonts = Array.from(document.fonts).filter(
    (font) =>
      /^MJX(ZERO|TEX(-[BIACV]|-MI|-S[1-4])?)$/.test(font.family) ||
      font.family.includes('Skuggsja'),
  );
  await Promise.allSettled(fonts.map((font) => font.load()));
  await document.fonts.ready;
});
document.getElementById('print').onclick = async () => {
  await lectureFonts;
  window.print();
};
