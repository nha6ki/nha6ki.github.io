// Move only the filter row, keeping the page at its current vertical position.
export function revealCategory(button: HTMLButtonElement) {
  const row = button.parentElement;
  if (!row || row.scrollWidth <= row.clientWidth) return;

  const bounds = row.getBoundingClientRect();
  const item = button.getBoundingClientRect();
  if (item.left < bounds.left + 6 || item.right > bounds.right - 6) {
    row.scrollLeft += item.left - bounds.left - (bounds.width - item.width) / 2;
  }
}
