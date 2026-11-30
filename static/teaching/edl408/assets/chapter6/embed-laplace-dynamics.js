'use strict';

async function embedLaplaceDynamics() {
  const frames = [...document.querySelectorAll('iframe[data-source][data-example]')];
  if (!frames.length) return;
  try {
    const response = await fetch(frames[0].dataset.source);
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

embedLaplaceDynamics();
