(() => {
'use strict';
const reduce = matchMedia('(prefers-reduced-motion: reduce)');

/* Project card drawings: trace once when they scroll into view, again on hover. */
const drawings = document.querySelectorAll('.project-drawing');
function trace(d) {
  if (reduce.matches) return;
  d.classList.remove('is-drawing'); void d.offsetWidth; d.classList.add('is-drawing');
}
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver(en => en.forEach(e => { if (e.isIntersecting) { trace(e.target); io.unobserve(e.target); } }), {threshold: .3});
  drawings.forEach(d => io.observe(d));
}
drawings.forEach(d => d.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') trace(d); }));
})();
