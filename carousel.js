const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const interval = 6000;
const canHover = window.matchMedia('(hover: hover)');

for (const carousel of document.querySelectorAll('[data-carousel]')) {
  const track = carousel.querySelector('.carousel-track');
  const controls = carousel.querySelector('.carousel-controls');
  const toggle = controls.querySelector('[data-carousel-toggle]');
  let paused = reducedMotion.matches;
  let visible = false;
  let lastInteraction = 0;

  function updateToggle() {
    toggle.textContent = paused ? 'Play auto-scroll' : 'Pause auto-scroll';
  }

  function move(direction) {
    const max = Math.max(0, track.scrollWidth - track.clientWidth);
    if (max < 2) return;
    const firstLeft = track.firstElementChild.offsetLeft;
    const stops = [...track.children].map((card) => Math.min(max, card.offsetLeft - firstLeft));
    const position = track.scrollLeft;
    const next = direction > 0
      ? stops.find((stop) => stop > position + 2) ?? 0
      : stops.reverse().find((stop) => stop < position - 2) ?? max;
    track.scrollTo({ left: next, behavior: reducedMotion.matches ? 'instant' : 'smooth' });
  }

  controls.hidden = false;
  updateToggle();
  controls.querySelector('[data-carousel-prev]').addEventListener('click', () => move(-1));
  controls.querySelector('[data-carousel-next]').addEventListener('click', () => move(1));
  toggle.addEventListener('click', () => {
    paused = !paused;
    lastInteraction = Date.now();
    updateToggle();
  });
  reducedMotion.addEventListener('change', () => {
    paused = reducedMotion.matches;
    updateToggle();
  });
  for (const event of ['pointerdown', 'wheel', 'keydown']) {
    carousel.addEventListener(event, () => {
      lastInteraction = Date.now();
    }, { passive: true });
  }

  if (!('IntersectionObserver' in window)) {
    toggle.hidden = true;
    continue;
  }

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
  }).observe(track);

  window.setInterval(() => {
    if (paused || !visible || document.hidden || carousel.matches(':focus-within')) return;
    if (canHover.matches && carousel.matches(':hover')) return;
    if (Date.now() - lastInteraction >= interval) move(1);
  }, interval);
}
