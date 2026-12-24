// Interactive demonstration of Step 4: vary a, with b = 0 and c = 1.
'use strict';

const data = [[0, 1.07], [1, 3.9], [2, 14.8], [3, 26.8]];
const slider = document.getElementById('coefficient-a');
const axes = document.getElementById('axes');
const residuals = document.getElementById('residuals');
const points = document.getElementById('points');
const curve = document.getElementById('curve');

// Fixed limits keep the effect of changing a visible.
const plot = { left: 52, right: 620, top: 12, bottom: 262 };
const xPixel = x => plot.left + x / 3.2 * (plot.right - plot.left);
const yPixel = y => plot.bottom - y / 42 * (plot.bottom - plot.top);
const f = (x, a) => a * x ** 2 + 1;
const format = (value, digits) => value.toLocaleString('is-IS', {
  minimumFractionDigits: digits,
  maximumFractionDigits: digits
});

function element(name, attributes, parent, label) {
  const node = document.createElementNS('http://www.w3.org/2000/svg', name);
  for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
  if (label !== undefined) node.textContent = label;
  parent.appendChild(node);
  return node;
}

function drawAxes() {
  for (let y = 0; y <= 40; y += 10) {
    element('line', { x1: plot.left, x2: plot.right, y1: yPixel(y), y2: yPixel(y), class: 'gridline' }, axes);
    element('text', { x: plot.left - 10, y: yPixel(y) + 4, 'text-anchor': 'end', class: 'tick' }, axes, y);
  }
  for (let x = 0; x <= 3; x++) {
    element('line', { x1: xPixel(x), x2: xPixel(x), y1: plot.top, y2: plot.bottom, class: 'gridline' }, axes);
    element('text', { x: xPixel(x), y: plot.bottom + 18, 'text-anchor': 'middle', class: 'tick' }, axes, x);
  }
  element('line', { x1: plot.left, x2: plot.right, y1: plot.bottom, y2: plot.bottom, class: 'axis' }, axes);
  element('line', { x1: plot.left, x2: plot.left, y1: plot.top, y2: plot.bottom, class: 'axis' }, axes);
  element('text', { x: (plot.left + plot.right) / 2, y: 297, 'text-anchor': 'middle', class: 'tick' }, axes, 'x');
  element('text', { x: 10, y: (plot.top + plot.bottom) / 2, class: 'tick' }, axes, 'y');
  for (const [x, y] of data) {
    element('circle', { cx: xPixel(x), cy: yPixel(y), r: 4.5, class: 'point' }, points);
  }
}

function update() {
  const a = Number(slider.value);
  const sumSquared = data.reduce((sum, [x, y]) => sum + (y - f(x, a)) ** 2, 0);
  document.getElementById('a-value').textContent = format(a, 2);
  document.getElementById('error').textContent = format(sumSquared, 3);

  const samples = Array.from({ length: 161 }, (_, i) => 3.2 * i / 160);
  const path = samples.map((x, i) => {
    return (i === 0 ? 'M' : 'L') + xPixel(x) + ',' + yPixel(f(x, a));
  }).join(' ');
  curve.setAttribute('d', path);

  residuals.replaceChildren();
  for (const [x, y] of data) {
    element('line', {
      x1: xPixel(x), x2: xPixel(x),
      y1: yPixel(y), y2: yPixel(f(x, a)),
      class: 'residual'
    }, residuals);
  }
}

slider.addEventListener('input', update);
document.getElementById('reset').addEventListener('click', () => {
  slider.value = '3';
  update();
});
drawAxes();
update();
