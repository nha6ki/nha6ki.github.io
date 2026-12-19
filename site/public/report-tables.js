// The Astro report scrolls its tables directly. The standalone reports use wrappers.
const mobile = matchMedia('screen and (max-width: 760px)');
const tables = document.querySelectorAll('.art2art-technical-evaluation table, .table-scroll, .table');

for (const scroller of tables) {
  const hint = document.createElement('div');
  hint.className = 'table-hint';
  hint.textContent = 'Scroll for more columns →';
  hint.hidden = true;
  scroller.before(hint);

  function update() {
    const width = scroller.scrollWidth - scroller.clientWidth;
    hint.hidden = !mobile.matches || width <= 1;
    // Reserve the space while scrolling so the table does not jump.
    hint.style.visibility = scroller.scrollLeft >= width - 1 ? 'hidden' : 'visible';
  }
  const observer = new ResizeObserver(update);
  observer.observe(scroller);
  const content = scroller.querySelector('table, tbody');
  if (content) observer.observe(content);
  scroller.addEventListener('scroll', update, { passive: true });
  mobile.addEventListener('change', update);
}
