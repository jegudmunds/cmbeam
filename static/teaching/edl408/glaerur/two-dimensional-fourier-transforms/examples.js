// Chapter 5. The images, their spectra and the reconstructions are computed here.
// Internal indices follow numpy.fft: DC first, then positive and negative frequencies.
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
    axes,
    text,
    dot,
    path,
  } = Lab;
  const { PI, sin, cos, hypot, abs, exp, log10, min, max } = Math;
  const N = 128,
    count = N * N,
    center = N / 2;
  const wrap = (i) => (i + N) % N;
  const signed = (i) => (i < center ? i : i - N);
  const field = (f) => Float64Array.from({ length: count }, (_, i) => f(i % N, Math.floor(i / N)));
  const zero = () => new Float64Array(count);
  const index = (x, y) => wrap(y) * N + wrap(x);

  // Radix-2 butterflies along one row (step 1) or one column (step N).
  function fft(re, im, start, step, inverse) {
    for (let i = 1, j = 0; i < N; i++) {
      let bit = N >> 1;
      while (j & bit) {
        j ^= bit;
        bit >>= 1;
      }
      j ^= bit;
      if (j > i) {
        const a = start + i * step,
          b = start + j * step;
        [re[a], re[b]] = [re[b], re[a]];
        [im[a], im[b]] = [im[b], im[a]];
      }
    }
    for (let len = 2; len <= N; len *= 2) {
      for (let j = 0; j < len / 2; j++) {
        const angle = ((inverse ? 1 : -1) * tau * j) / len;
        const wr = cos(angle),
          wi = sin(angle);
        for (let k = j; k < N; k += len) {
          const i = start + k * step,
            o = i + (step * len) / 2;
          const a = wr * re[o] - wi * im[o],
            b = wi * re[o] + wr * im[o];
          re[o] = re[i] - a;
          im[o] = im[i] - b;
          re[i] += a;
          im[i] += b;
        }
      }
    }
  }
  function transform(real, imag = zero(), inverse = false) {
    const re = real.slice(),
      im = imag.slice();
    for (let i = 0; i < N; i++) fft(re, im, i * N, 1, inverse);
    for (let i = 0; i < N; i++) fft(re, im, i, N, inverse);
    if (inverse)
      for (let i = 0; i < count; i++) {
        re[i] /= count;
        im[i] /= count;
      }
    return { re, im };
  }
  const invert = (F) => transform(F.re, F.im, true).re;
  const magnitude = (F) => F.re.map((v, i) => hypot(v, F.im[i]));
  function filter(F, gain) {
    const mask = field((x, y) => gain(signed(x), signed(y)));
    return invert({ re: F.re.map((v, i) => v * mask[i]), im: F.im.map((v, i) => v * mask[i]) });
  }
  function normalize(a) {
    const low = min(...a),
      span = max(...a) - low || 1;
    return a.map((v) => (v - low) / span);
  }

  // Analytic test targets: a mountain skyline and a resolution chart.
  const landscape = field((x, y) => {
    let b = 0.66 - 0.0032 * y;
    if (hypot(x - 91, y - 93) < 15) b = 1;
    const ridge = 90 - abs(x - 39) * 0.89 + 2 * sin(x / 4) + 1.5 * cos(x / 1.7);
    if (y < ridge) b = y > ridge - 10 - 4 * sin(x / 3) ? 0.92 : 0.29 + 0.06 * sin(x / 3 + y / 6);
    if (y < 66 - abs(x - 98) * 0.57 + 2 * sin(x / 6)) b = 0.22;
    if (y < 40 + 6 * cos(x / 17) + x / 18) b = 0.09;
    if (y < 31)
      b = 0.32 + 0.04 * sin(y * 2 + x / 8) + (abs(x - 91) < 9 + 4 * sin(y * 3) ? 0.41 : 0);
    return b;
  });
  const chart = field((x, y) => {
    const r = hypot(x - 64, y - 64);
    if (r > 57) return 0.05;
    if (r > 51) return 0.88;
    if (r < 10) return 1;
    if (r < 40) return sin(18 * Math.atan2(y - 64, x - 64)) > 0 ? 0.95 : 0.12;
    return 0.27;
  });
  const wave = (u, v, angle = 0) => field((x, y) => cos((tau * (x * u + y * v)) / N + angle));
  const clamp = (v) => max(0, min(1, v));
  const palettes = {
    gray: (v) => [v, v, v],
    heat: (v) => [0.035 + v * v, 0.08 + v, 0.19 + 1.4 * v - v * v * 0.65],
    phase: (v) => [0, 1, 2].map((k) => 0.52 + 0.46 * cos(tau * (v + k / 3))),
  };
  // Display y upwards. The centered spectrum can be cropped without changing the FFT.
  function panel(
    c,
    side,
    title,
    values,
    { palette = 'gray', shift = false, size = N, guide = false, brightness = null } = {},
  ) {
    const tile = document.createElement('canvas');
    tile.width = size;
    tile.height = size;
    const ctx = tile.getContext('2d'),
      pixels = ctx.createImageData(size, size);
    for (let j = 0; j < size; j++)
      for (let i = 0; i < size; i++) {
        const x = shift ? i - size / 2 : i,
          y = shift ? j - size / 2 : j,
          k = index(x, y);
        const p = 4 * ((size - 1 - j) * size + i);
        const rgb = palettes[palette](clamp(values[k]));
        for (let m = 0; m < 3; m++)
          pixels.data[p + m] = 255 * clamp(rgb[m]) * (brightness ? brightness[k] : 1);
        pixels.data[p + 3] = 255;
      }
    ctx.putImageData(pixels, 0, 0);
    const left = side ? 394 : 18,
      top = 32,
      L = 316;
    text(c, left + L / 2, 14, title, ink, 'center', 19);
    c.imageSmoothingEnabled = false;
    c.drawImage(tile, left, top, L, L);
    if (guide) {
      const dx = left + L / 2 + L / (2 * size),
        dy = top + L / 2 - L / (2 * size);
      path(
        c,
        [
          [left, dy],
          [left + L, dy],
        ],
        '#ffffff52',
        1,
      );
      path(
        c,
        [
          [dx, top],
          [dx, top + L],
        ],
        '#ffffff52',
        1,
      );
      text(c, left + L - 12, dy - 15, 'u', '#cce4ff');
      text(c, dx + 14, top + 12, 'v', '#cce4ff');
    }
  }
  function spectrumPanel(c, F, size = N) {
    const a = magnitude(F),
      peak = max(...a) || 1;
    const scaled = a.map((v) => 1 + (20 * log10(max(v / peak, 1e-9))) / 70);
    panel(c, 1, 'Stærðarróf [−70 til 0 dB]', scaled, {
      shift: true,
      guide: true,
      size,
      palette: 'heat',
    });
  }
  function spikePanel(c, F, size = 48, scale = count / 2) {
    const a = magnitude(F);
    panel(
      c,
      1,
      'Stærðarróf',
      a.map((v) => v / scale),
      { shift: true, guide: true, size, palette: 'heat' },
    );
    for (let k = 0; k < count; k++) {
      if (a[k] < 0.001 * scale) continue;
      const u = signed(k % N),
        v = signed(Math.floor(k / N));
      const x = 394 + 316 * (0.5 + (u + 0.5) / size),
        y = 32 + 316 * (0.5 - (v + 0.5) / size);
      dot(c, x, y, '#2ee4e9', 3 + (5 * a[k]) / scale);
      dot(c, x, y, 'white', 2.5);
    }
  }

  const stripes = wave(12, 7);
  const contaminated = landscape.map((v, i) => 0.18 + 0.64 * v + 0.17 * stripes[i]);
  experiment(
    'interference',
    [
      [['Frummynd', 'Tíðniróf', 'Sía'], 1],
      ['Lárétt tíðni', 0, 20, 1, 12],
      ['Lóðrétt tíðni', 0, 20, 1, 7],
    ],
    (c, mode, u, v) => {
      const F = transform(contaminated);
      panel(c, 0, 'Mæling', contaminated);
      if (mode === 0)
        panel(
          c,
          1,
          'Án truflunar',
          landscape.map((v) => 0.18 + 0.64 * v),
        );
      if (mode === 1) {
        spectrumPanel(c, F, 64);
        for (const s of [-1, 1]) {
          const x = 394 + 316 * (0.5 + (s * u + 0.5) / 64),
            y = 32 + 316 * (0.5 - (s * v + 0.5) / 64);
          c.strokeStyle = '#ffb046';
          c.lineWidth = 2;
          c.beginPath();
          c.arc(x, y, 9, 0, tau);
          c.stroke();
        }
      }
      if (mode === 2) {
        const clean = filter(F, (x, y) => ((x === u && y === v) || (x === -u && y === -v) ? 0 : 1));
        panel(c, 1, 'Eftir síun', clean);
      }
      return 'Valið par: ±(' + u + ', ' + v + ')';
    },
  );

  experiment(
    'grating',
    [
      ['Lárétt tíðni u', -15, 15, 1, 3],
      ['Lóðrétt tíðni v', -15, 15, 1, 4],
      ['Fasi [°]', 0, 360, 15, 0],
    ],
    (c, u, v, phase) => {
      const g = wave(u, v, (phase * PI) / 180);
      panel(
        c,
        0,
        'Kósínusgrind',
        g.map((a) => 0.5 + 0.48 * a),
      );
      spikePanel(c, transform(g));
      return u || v
        ? 'Bil: ' + num(N / hypot(u, v), 1) + ' mynddílar\nToppar: ±(' + u + ', ' + v + ')'
        : 'Fast gildi: ' + num(g[0], 2);
    },
  );

  experiment(
    'shift',
    [
      [['fft2', 'fftshift'], 0],
      ['Meðalbirta', 0.1, 0.6, 0.05, 0.45],
    ],
    (c, n, mean) => {
      const g = wave(15, 9).map((v) => mean + 0.4 * v),
        a = magnitude(transform(g));
      panel(c, 0, 'Grind og fasti', g);
      const dots = field((x, y) => {
        let level = 0;
        for (const s of [0, 1, -1]) {
          const d = hypot(signed(wrap(x - 15 * s)), signed(wrap(y - 9 * s)));
          if (d < 2.5) level = a[index(15 * s, 9 * s)] / (0.6 * count);
        }
        return level;
      });
      panel(c, 1, n ? 'Miðjað róf' : 'Róf í röð NumPy', dots, {
        shift: !!n,
        guide: !!n,
        palette: 'heat',
      });
      return 'Núlltíðni í sæti ' + (n ? '[64, 64]' : '[0, 0]') + '\nF(0, 0) / N² = ' + num(mean);
    },
  );

  experiment(
    'sumGrids',
    [
      ['Fjöldi grinda', 1, 3, 1, 3],
      ['Sveifluvídd síðustu', 0, 1, 0.05, 0.8],
    ],
    (c, n, a) => {
      const patterns = [wave(6, 0), wave(0, 9), wave(12, 13)];
      const g = field((x, y) =>
        sum(patterns.slice(0, n).map((p, i) => p[index(x, y)] * (i === n - 1 ? a : 1))),
      );
      panel(
        c,
        0,
        'Summa grinda',
        g.map((v) => 0.5 + v / 6),
      );
      spikePanel(c, transform(g));
      return (
        'Fjöldi para: ' +
        (a === 0 ? n - 1 : n) +
        '\nStærð síðasta pars á hvorri hlið: ' +
        num(a / 2)
      );
    },
  );

  experiment(
    'translate',
    [
      ['Hliðrun [mynddílar]', 0, 64, 1, 10],
      [['Stærð', 'Fasi'], 0],
    ],
    (c, d, phase) => {
      const shifted = field((x, y) => landscape[index(x - d, y)]),
        F = transform(shifted);
      panel(c, 0, 'Hliðruð mynd', shifted);
      if (!phase) spectrumPanel(c, F);
      else
        panel(
          c,
          1,
          'Fasi [−π til π]',
          F.im.map((v, i) => 0.5 + Math.atan2(v, F.re[i]) / tau),
          { shift: true, palette: 'phase', brightness: magnitude(F).map((v) => min(1, v / 6)) },
        );
      return 'Fasabreyting við (1, 0): ' + num((-360 * d) / N, 1) + '°';
    },
  );

  experiment(
    'exchange',
    [
      [['Stærð A', 'Stærð B'], 0],
      [['Fasi A', 'Fasi B'], 1],
    ],
    (c, m, p) => {
      const images = [landscape, chart],
        a = magnitude(transform(images[m])),
        F = transform(images[p]);
      const phase = F.im.map((v, i) => Math.atan2(v, F.re[i]));
      const z = invert({
        re: a.map((v, i) => v * cos(phase[i])),
        im: a.map((v, i) => v * sin(phase[i])),
      });
      panel(c, 0, 'Mynd ' + (p ? 'B' : 'A') + ' gefur fasann', images[p]);
      panel(c, 1, 'Endurgerð', normalize(z));
      return 'A: Fjall og sól\nB: Geislamynstur';
    },
  );

  experiment(
    'radial',
    [
      ['Radíus [lotur á mynd]', 1, 64, 1, 10],
      [['Lághleypisía', 'Háhleypisía'], 0],
      [['Fjall', 'Geislar'], 0],
    ],
    (c, r, high, n) => {
      const src = n ? chart : landscape;
      const g = filter(transform(src), (u, v) => Number(high ? hypot(u, v) > r : hypot(u, v) <= r));
      panel(c, 0, 'Frummynd', src);
      panel(c, 1, 'Eftir síun', high ? g.map((v) => v + 0.5) : g);
      return (
        'Meðalbirta fyrir síun: ' + num(sum(src) / count) + '\nEftir síun: ' + num(sum(g) / count)
      );
    },
  );

  experiment(
    'ringing',
    [
      ['Radíus [lotur á mynd]', 2, 36, 1, 8],
      [['Skörp mörk', 'Gauss-sía'], 0],
    ],
    (c, r, n) => {
      const box = field((x) => (x >= 32 && x < 96 ? 1 : 0));
      const z = filter(transform(box), (u, v) =>
        n ? exp(-(u * u + v * v) / (2 * r * r)) : Number(hypot(u, v) <= r),
      );
      const p = axes(c, grid(0, 128, 9), [-0.25, 0, 0.25, 0.5, 0.75, 1, 1.25], 'Birta', 'Dálkur');
      p.series(seq(N), Array.from(box.slice(0, N)), blue, 'dash');
      p.series(seq(N), Array.from(z.slice(0, N)), red, 'line', 3);
      return 'Lágmark: ' + num(min(...z), 3) + '\nHámark: ' + num(max(...z), 3);
    },
  );

  experiment(
    'pupil',
    [
      ['Þvermál / breidd [dílar]', 8, 48, 2, 20],
      [['Hringur', 'Ferningur', 'Rauf'], 0],
    ],
    (c, D, shape) => {
      const mask = field((x, y) => {
        const u = x - center + 0.5,
          v = y - center + 0.5;
        return Number(
          shape === 0
            ? hypot(u, v) <= D / 2
            : abs(u) <= D / 2 && abs(v) <= (shape === 1 ? D / 2 : 28),
        );
      });
      const a = magnitude(transform(mask));
      panel(c, 0, 'Ljósop', mask);
      panel(
        c,
        1,
        'Styrkur í fjarsviði',
        a.map((v) => 1 + (20 * log10(max(1e-9, v / a[0]))) / 45),
        { shift: true, size: 64, palette: 'heat' },
      );
      return shape === 0
        ? 'Radíus að fyrsta lágmarki ≈ ' + num((1.22 * N) / D, 1) + ' dílar í rófinu'
        : 'Fyrsta núll lárétt ≈ ' + num(N / D, 1) + ' dílar frá miðju';
    },
  );

  experiment(
    'leak2',
    [
      ['Lotur yfir breidd', 5, 15, 0.1, 8.5],
      [['Án glugga', 'Hann-gluggi'], 0],
    ],
    (c, u, n) => {
      const w = (i) => 0.5 - 0.5 * cos((tau * i) / (N - 1));
      const g = field((x, y) => cos((tau * u * x) / N) * (n ? w(x) * w(y) : 1));
      panel(
        c,
        0,
        'Grind eftir gluggun',
        g.map((v) => 0.5 + v / 2),
      );
      spectrumPanel(c, transform(g), 64);
      return 'Tíðnibil: 1 lota yfir breidd\nFjöldi lota: ' + num(u, 1);
    },
  );

  experiment(
    'alias2',
    [
      ['Lotur yfir breidd', 1, 32, 1, 19],
      [['64 sýni', '32 sýni', '16 sýni'], 1],
    ],
    (c, u, n) => {
      const m = [64, 32, 16][n],
        alias = abs(u - m * Math.round(u / m));
      panel(
        c,
        0,
        '128 sýni',
        wave(u, 0).map((v) => 0.5 + 0.5 * v),
      );
      panel(
        c,
        1,
        m + ' sýni',
        field((x) => 0.5 + 0.5 * cos((tau * u * Math.floor((x * m) / N)) / m)),
      );
      return 'Nyquist-mörk: ' + m / 2 + ' lotur\nSýnileg tíðni: ' + alias + ' lotur';
    },
  );
})();
