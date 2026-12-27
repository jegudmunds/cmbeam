// Explore a Boolean condition on the notebook's reproducible detector data.
'use strict';

(() => {
  const root = document.querySelector('[data-detector-threshold]');
  if (!root) return;
  const byId = id => root.querySelector('#detector-' + id);

  const threshold = byId('threshold');
  const maskView = byId('mask-view');
  const axes = byId('plot-axes');
  const cellsGroup = byId('plot-cells');
  const labelsGroup = byId('plot-labels');
  const cells = [];
  const size = 28;
  const left = 36;
  const top = 10;

  function svgElement(name, attributes, parent, label) {
    const element = document.createElementNS('http://www.w3.org/2000/svg', name);
    Object.entries(attributes).forEach(([key, value]) => element.setAttribute(key, value));
    if (label !== undefined) element.textContent = label;
    parent.appendChild(element);
    return element;
  }

  // Linear interpolation from white toward blue or red.
  function measurementColor(value) {
    const fraction = Math.min(Math.abs(value) / 8, 1);
    const endpoint = value < 0 ? [33, 102, 172] : [178, 24, 43];
    const color = endpoint.map(channel => Math.round(247 + fraction * (channel - 247)));
    return 'rgb(' + color.join(',') + ')';
  }

  function drawGrid() {
    for (let i = 0; i < detectorMeasurements.length; i++) {
      svgElement('text', { x: left - 9, y: top + (i + 0.5) * size + 4, class: 'detector-axis-label' }, axes, i);
      svgElement('text', { x: left + (i + 0.5) * size, y: top + 10 * size + 14, class: 'detector-axis-label' }, axes, i);
      for (let j = 0; j < detectorMeasurements[i].length; j++) {
        const value = detectorMeasurements[i][j];
        const x = left + j * size;
        const y = top + i * size;
        const rectangle = svgElement('rect', { x, y, width: size, height: size, class: 'detector-pixel' }, cellsGroup);
        const title = svgElement('title', {}, rectangle);
        const label = svgElement('text', { x: x + size / 2, y: y + size / 2, class: 'detector-cell-label' }, labelsGroup);
        cells.push({ value, i, j, rectangle, title, label });
      }
    }
    svgElement('text', { x: left + 5 * size, y: 328, class: 'detector-axis-label' }, axes, 'Dálkur, j');
    svgElement('text', { x: 10, y: top + 5 * size, transform: 'rotate(-90 10 ' + (top + 5 * size) + ')', class: 'detector-axis-label' }, axes, 'Lína, i');
  }

  function update() {
    const limit = Number(threshold.value);
    const showMask = maskView.checked;
    let selected = 0;
    for (const cell of cells) {
      const isSelected = Math.abs(cell.value) > limit;
      if (isSelected) selected++;
      cell.rectangle.setAttribute('class', isSelected && !showMask ? 'detector-pixel detector-selected' : 'detector-pixel');
      cell.rectangle.setAttribute('fill', showMask ? (isSelected ? '#174ea6' : '#e5eaf0') : measurementColor(cell.value));
      cell.label.textContent = showMask ? (isSelected ? '1' : '0') : cell.value.toFixed(1);
      cell.label.setAttribute('fill', (showMask ? isSelected : Math.abs(cell.value) > 6) ? 'white' : '#17233b');
      cell.title.textContent = '(' + cell.i + ', ' + cell.j + '): ' + cell.value.toFixed(3) + (isSelected ? ' — True' : ' — False');
    }
    byId('threshold-value').textContent = limit.toLocaleString('is-IS', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
    byId('count').textContent = selected + ' / ' + cells.length;
    byId('data-legend').hidden = showMask;
    byId('mask-legend').hidden = !showMask;
  }

  threshold.addEventListener('input', update);
  maskView.addEventListener('change', update);
  drawGrid();
  update();
})();
