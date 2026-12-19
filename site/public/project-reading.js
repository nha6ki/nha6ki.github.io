// Use the article's own headings and preserve existing deep links.
const main = document.querySelector('main');
const japanese = document.documentElement.lang === 'ja';
const contents = main.querySelector('[data-project-contents]');
if (contents) {
  const menu = document.createElement('details');
  menu.className = 'project-contents';
  const summary = document.createElement('summary');
  summary.textContent = japanese ? 'このページの目次' : 'On this page';
  menu.append(summary);
  main.querySelectorAll('h2').forEach((heading, index) => {
    heading.id ||= 'project-section-' + (index + 1);
    const link = document.createElement('a');
    link.href = '#' + heading.id;
    link.textContent = heading.textContent.trim();
    menu.append(link);
  });
  contents.replaceWith(menu);
}

// Enhance only direct links to full-size figures. Keep other destinations,
// modified clicks, and the original image links when JavaScript is disabled.
const dialog = document.createElement('dialog');
if (typeof dialog.showModal === 'function') {
  dialog.className = 'project-viewer';
  dialog.setAttribute('aria-label', japanese ? '図の拡大表示' : 'Enlarged figure');
  const toolbar = document.createElement('header');
  const fit = document.createElement('button');
  const close = document.createElement('button');
  close.textContent = japanese ? '閉じる ×' : 'Close ×';
  close.addEventListener('click', () => dialog.close());
  const viewport = document.createElement('div');
  viewport.tabIndex = 0;
  const enlarged = new Image();
  viewport.append(enlarged);
  function setFit(enabled) {
    enlarged.classList.toggle('fit', enabled);
    fit.textContent = enabled
      ? (japanese ? '拡大' : 'Zoom in')
      : (japanese ? '全体を表示' : 'Fit image');
    viewport.scrollTo(0, 0);
  }
  fit.addEventListener('click', () => setFit(!enlarged.classList.contains('fit')));
  toolbar.append(fit, close);
  dialog.append(toolbar, viewport);
  dialog.addEventListener('close', () => {
    if (!dialog.open) dialog.remove();
  });
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });

  for (const image of main.querySelectorAll('a img')) {
    const link = image.closest('a');
    if (link.href !== image.src || link.matches('.project-cover-link, .evidence a, .illustrated a, article > figure > a')) continue;
    link.classList.add('project-zoom');
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
      event.preventDefault();
      enlarged.alt = image.alt;
      // Keep the layout selected by <picture> when a narrow screen uses a vertical diagram.
      const source = image.currentSrc || image.src;
      const vertical = source !== image.src && image.naturalHeight > image.naturalWidth;
      enlarged.src = source;
      enlarged.style.width = Math.max(vertical ? 580 : 900, image.clientWidth * 1.6, Math.min(image.naturalWidth, 1600)) + 'px';
      setFit(false);
      document.body.append(dialog);
      dialog.showModal();
    });
  }
}
