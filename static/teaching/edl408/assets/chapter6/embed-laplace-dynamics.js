'use strict';

async function embedLaplaceDynamics(source, frames) {
  try {
    const response = await fetch(source);
    if (!response.ok) throw new Error('Animation HTML could not be loaded');
    const animation = await response.text();
    for (const frame of frames) frame.srcdoc = animation;
  } catch (error) {
    for (const frame of frames) {
      const link = document.createElement('a');
      link.href = frame.dataset.source + '?example=' + encodeURIComponent(frame.dataset.example);
      link.textContent = 'Opna hreyfimynd';
      frame.replaceWith(link);
    }
  }
}

const bySource = new Map();
for (const frame of document.querySelectorAll('iframe[data-source][data-example]')) {
  const source = frame.dataset.source;
  if (!bySource.has(source)) bySource.set(source, []);
  bySource.get(source).push(frame);
}
for (const [source, frames] of bySource) embedLaplaceDynamics(source, frames);
