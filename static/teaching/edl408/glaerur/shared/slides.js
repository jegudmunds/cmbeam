/* Shared navigation and presentation controls. */
'use strict';
const slides = [...document.querySelectorAll('.slide')];
const $ = id => document.getElementById(id);
let index = 0,
  overview = false;

function resize() {
  let avail = $('view').getBoundingClientRect();
  let scale = Math.min(avail.width / 1280, avail.height / 720);
  $('frame').style.width = (1280 * scale) + 'px';
  $('frame').style.height = (720 * scale) + 'px';
  $('deck').style.transform = 'scale(' + scale + ')';
}

function show(next, writeHash = true) {
  index = Math.max(0, Math.min(slides.length - 1, next));
  slides.forEach((s, i) => {
    s.classList.toggle('active', i === index);
    s.setAttribute('aria-hidden', i === index ? 'false' : 'true')
  });
  $('prev').disabled = index === 0;
  $('next').disabled = index === slides.length - 1;
  $('counter').textContent = (index + 1) + ' / ' + slides.length;
  if (writeHash) history.replaceState(null, '', '#' + (index + 1));
  [...$('overview-list').children].forEach((el, i) => el.classList.toggle('current', i === index));
  document.dispatchEvent(new CustomEvent('lecture-slide-change', {
    detail: {
      index,
      slide: slides[index]
    }
  }));
}
slides.forEach((s, i) => {
  const num = s.querySelector('.slide-number');
  if (num) num.textContent = i + 1;
  const btn = document.createElement('button');
  btn.className = 'overview-item';
  let name = document.createElement('strong');
  name.textContent = s.dataset.title;
  let number = document.createElement('span');
  number.textContent = 'Glæra ' + (i + 1);
  btn.append(name, number);
  btn.addEventListener('click', () => {
    toggleOverview(false);
    show(i)
  });
  $('overview-list').append(btn);
});

function toggleOverview(force) {
  overview = typeof force === 'boolean' ? force : !overview;
  $('overview').classList.toggle('open', overview);
  $('overview-button').setAttribute('aria-pressed', String(overview))
}
async function fullscreen() {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen()
  } catch (e) {
    alert('Notið F11 til að fylla skjáinn í vafranum.')
  }
}
document.addEventListener('fullscreenchange', () => {
  $('fullscreen').textContent = document.fullscreenElement ? 'Loka skjáham' : 'Allur skjár';
  resize()
});
$('prev').onclick = () => show(index - 1);
$('next').onclick = () => show(index + 1);
$('overview-button').onclick = () => toggleOverview();
$('fullscreen').onclick = fullscreen;
$('print').onclick = () => window.print();
window.addEventListener('keydown', e => {
  if (e.target.matches('input,textarea,select') && e.key !== 'Escape') return;
  if (e.target.matches('button,a') && e.key === ' ') return;
  if (['ArrowRight', 'ArrowDown', 'PageDown', ' '].includes(e.key)) {
    e.preventDefault();
    toggleOverview(false);
    show(index + 1)
  } else if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(e.key)) {
    e.preventDefault();
    toggleOverview(false);
    show(index - 1)
  } else if (e.key === 'Home') {
    e.preventDefault();
    toggleOverview(false);
    show(0)
  } else if (e.key === 'End') {
    e.preventDefault();
    toggleOverview(false);
    show(slides.length - 1)
  } else if (e.key.toLowerCase() === 'f') {
    e.preventDefault();
    fullscreen()
  } else if (e.key.toLowerCase() === 'o') {
    e.preventDefault();
    toggleOverview()
  } else if (e.key === 'Escape') toggleOverview(false);
});
window.addEventListener('resize', resize);
window.addEventListener('hashchange', () => {
  const v = Number(location.hash.slice(1));
  if (Number.isInteger(v) && v >= 1 && v <= slides.length) show(v - 1, false)
});
let touchStart = null;
$('view').addEventListener('touchstart', e => {
  if (e.target.closest('input,button,a')) return;
  touchStart = e.changedTouches[0].clientX
}, {
  passive: true
});
$('view').addEventListener('touchend', e => {
  if (touchStart === null) return;
  const delta = e.changedTouches[0].clientX - touchStart;
  touchStart = null;
  if (Math.abs(delta) > 50) show(index + (delta < 0 ? 1 : -1))
}, {
  passive: true
});

// Initialize the first slide, honoring links such as #4.
resize();
const start = Number(location.hash.slice(1));
show(Number.isInteger(start) && start >= 1 && start <= slides.length ? start - 1 : 0, false);
