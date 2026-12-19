// Move only the filter row, keeping the page at its current vertical position.
export function revealCategory(button: HTMLButtonElement) {
  const row = button.parentElement;
  if (!row || row.scrollWidth <= row.clientWidth) return;

  const bounds = row.getBoundingClientRect();
  const item = button.getBoundingClientRect();
  if (item.left < bounds.left + 14 || item.right > bounds.right - 14) {
    row.scrollLeft += item.left - bounds.left - (bounds.width - item.width) / 2;
  }
}

// Keep the selected filter visible after rotation and fade only scrollable edges.
export function watchCategories(row: HTMLElement) {
  const update = () => {
    const remaining = row.scrollWidth - row.clientWidth - row.scrollLeft;
    row.toggleAttribute('data-more-left', row.scrollLeft > 1);
    row.toggleAttribute('data-more-right', remaining > 1);
  };

  row.addEventListener('scroll', update, { passive: true });
  new ResizeObserver(() => {
    const active = row.querySelector<HTMLButtonElement>('[aria-pressed="true"]');
    if (active) revealCategory(active);
    update();
  }).observe(row);
}
