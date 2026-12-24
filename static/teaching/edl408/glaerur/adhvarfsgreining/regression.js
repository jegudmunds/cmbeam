'use strict';
// All sample data and least-squares calculations live here, not in slides.js.
(() => {
  const $ = id => document.getElementById(id);
  const fmt = (n, d = 2) => n.toLocaleString('is-IS', {
    minimumFractionDigits: d,
    maximumFractionDigits: d
  });

  const data = [
    [0, 1.3],
    [1, 2.4],
    [2, 2.2],
    [3, 4.4],
    [4, 4.6],
    [5, 6.1],
    [6, 6.2],
    [7, 7.7],
    [8, 8.1]
  ];
  const canvas = $('plot'),
    ctx = canvas.getContext('2d');
  const aEl = $('slider-a'),
    bEl = $('slider-b');

  function draw() {
    const a = Number(aEl.value),
      b = Number(bEl.value);
    $('value-a').textContent = fmt(a, 3);
    $('value-b').textContent = fmt(b, 3);
    $('sse').textContent = fmt(data.reduce((s, [x, y]) => s + (y - a * x - b) ** 2, 0), 3);
    const W = canvas.width,
      H = canvas.height,
      p = {
        l: 86,
        r: 32,
        t: 24,
        b: 74
      };
    const xmin = -.4,
      xmax = 8.4,
      ymin = -1.5,
      ymax = 12;
    const xp = x => p.l + (x - xmin) / (xmax - xmin) * (W - p.l - p.r);
    const yp = y => H - p.b - (y - ymin) / (ymax - ymin) * (H - p.t - p.b);
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, W, H);
    ctx.font = '25px system-ui';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let x = 0; x <= 8; x++) {
      ctx.strokeStyle = '#e6eaf0';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(xp(x), p.t);
      ctx.lineTo(xp(x), H - p.b);
      ctx.stroke();
      ctx.fillStyle = '#647087';
      ctx.fillText(x, xp(x), H - p.b + 26)
    }
    ctx.textAlign = 'right';
    for (let y = 0; y <= 12; y += 2) {
      ctx.strokeStyle = '#e6eaf0';
      ctx.beginPath();
      ctx.moveTo(p.l, yp(y));
      ctx.lineTo(W - p.r, yp(y));
      ctx.stroke();
      ctx.fillStyle = '#647087';
      ctx.fillText(y, p.l - 14, yp(y))
    }
    ctx.strokeStyle = '#17233b';
    ctx.lineWidth = 2;
    ctx.strokeRect(p.l, p.t, W - p.l - p.r, H - p.t - p.b);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#17233b';
    ctx.font = '29px system-ui';
    ctx.fillText('x', (p.l + W - p.r) / 2, H - 15);
    ctx.save();
    ctx.translate(24, (p.t + H - p.b) / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText('y', 0, 0);
    ctx.restore();
    ctx.save();
    ctx.beginPath();
    ctx.rect(p.l, p.t, W - p.l - p.r, H - p.t - p.b);
    ctx.clip();
    ctx.strokeStyle = '#13a4ba';
    ctx.lineWidth = 3;
    ctx.setLineDash([9, 7]);
    for (const [x, y] of data) {
      ctx.beginPath();
      ctx.moveTo(xp(x), yp(y));
      ctx.lineTo(xp(x), yp(a * x + b));
      ctx.stroke()
    }
    ctx.setLineDash([]);
    ctx.strokeStyle = '#10366f';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(xp(xmin), yp(a * xmin + b));
    ctx.lineTo(xp(xmax), yp(a * xmax + b));
    ctx.stroke();
    for (const [x, y] of data) {
      ctx.beginPath();
      ctx.arc(xp(x), yp(y), 8, 0, Math.PI * 2);
      ctx.fillStyle = '#174ea6';
      ctx.fill();
      ctx.strokeStyle = 'white';
      ctx.lineWidth = 2;
      ctx.stroke()
    }
    ctx.restore();
  }
  aEl.oninput = bEl.oninput = draw;
  $('fit').onclick = () => {
    const mx = data.reduce((s, p) => s + p[0], 0) / data.length,
      my = data.reduce((s, p) => s + p[1], 0) / data.length;
    const a = data.reduce((s, [x, y]) => s + (x - mx) * (y - my), 0) / data.reduce((s, [x]) => s + (x - mx) ** 2, 0),
      b = my - a * mx;
    aEl.value = a.toFixed(3);
    bEl.value = b.toFixed(3);
    draw();
  };
  $('reset').onclick = () => {
    aEl.value = .55;
    bEl.value = 2.2;
    draw()
  };

  // Repaint when this slide becomes visible, and once at startup for printing.
  document.addEventListener('lecture-slide-change', event => {
    if (event.detail.slide.classList.contains('demo')) draw();
  });
  draw();
})();
