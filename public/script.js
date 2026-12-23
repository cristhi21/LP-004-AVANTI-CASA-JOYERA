// Mensaje prellenado en cada enlace de WhatsApp
document.querySelectorAll('[data-wa]').forEach((a) => {
  a.href = `https://wa.me/573184413600?text=${encodeURIComponent(a.dataset.wa)}`;
});

document.getElementById('year').textContent = new Date().getFullYear();

const carousel = document.querySelector('.carousel');
const track = carousel.querySelector('.track');
const bar = carousel.querySelector('.progress span');
const pauseBtn = document.getElementById('pause');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

let paused = reducedMotion.matches;
let hovering = false;
let visible = false;

function move(dir) {
  const slide = track.querySelector('.slide');
  const step = slide.offsetWidth + parseFloat(getComputedStyle(track).columnGap);
  const max = track.scrollWidth - track.clientWidth;
  // Al llegar a un extremo, vuelve al otro
  let left = track.scrollLeft + dir * step;
  if (dir > 0 && track.scrollLeft >= max - 2) left = 0;
  if (dir < 0 && track.scrollLeft <= 2) left = max;
  track.scrollTo({ left, behavior: reducedMotion.matches ? 'auto' : 'smooth' });
}

function updateProgress() {
  bar.style.transform = `scaleX(${(track.scrollLeft + track.clientWidth) / track.scrollWidth})`;
}

function renderPause() {
  pauseBtn.textContent = paused ? '▶' : '❚❚';
  pauseBtn.setAttribute('aria-label', paused ? 'Reproducir carrusel' : 'Pausar carrusel');
}

carousel.querySelectorAll('[data-dir]').forEach((btn) => {
  btn.addEventListener('click', () => move(Number(btn.dataset.dir)));
});
pauseBtn.addEventListener('click', () => { paused = !paused; renderPause(); });

track.addEventListener('keydown', (e) => {
  if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
  e.preventDefault();
  move(e.key === 'ArrowRight' ? 1 : -1);
});

track.addEventListener('pointerenter', () => { hovering = true; });
track.addEventListener('pointerleave', () => { hovering = false; });
// En pantallas táctiles, deslizar detiene el avance automático
track.addEventListener('touchstart', () => { paused = true; renderPause(); }, { passive: true });
track.addEventListener('scroll', updateProgress, { passive: true });
addEventListener('resize', updateProgress);

new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }, { threshold: 0.3 })
  .observe(carousel);

setInterval(() => {
  if (!paused && !hovering && visible && !document.hidden && !track.contains(document.activeElement)) move(1);
}, 4000);

renderPause();
updateProgress();
