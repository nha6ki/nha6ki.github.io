// Original pictograms for skills without an icon in Simple Icons.
function pictogram(shapes: string) {
  return {
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><g fill="currentColor">${shapes}</g></svg>`,
  };
}

export const skillIcons = {
  matlab: pictogram(
    '<path d="M1 14l6-3 4-5 1 6-5 5zm7 4 6-6-2-6 5-5 6 19-6-4-5 7z"/>',
  ),
  umap: pictogram(
    '<circle cx="4" cy="7" r="2.6"/><circle cx="10" cy="4" r="2.3"/><circle cx="9" cy="10" r="2"/><circle cx="4" cy="17" r="2"/><circle cx="8" cy="21" r="1.6"/><circle cx="15" cy="16" r="2.5"/><circle cx="20" cy="12" r="2.2"/><circle cx="20" cy="20" r="2.8"/>',
  ),
  eeg: pictogram(
    '<path d="M1 13h4l2-5 3 13 4-18 3 13 2-6 1 3h3" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/>',
  ),
  fmri: pictogram(
    '<path d="M11 4C9 1 5 3 5 6 2 6 1 10 3 12c-3 3-1 7 2 7 1 4 6 4 6 0v-5H8v-2h3zm2 0c2-3 6-1 6 2 3 0 4 4 2 6 3 3 1 7-2 7-1 4-6 4-6 0zM15 10a2.6 2.6 0 1 0 5.2 0 2.6 2.6 0 1 0-5.2 0" fill-rule="evenodd"/>',
  ),
  fsl: pictogram(
    '<path d="M1 7l11-6 11 6-11 6zM1 12l2.8-1.5L12 15l8.2-4.5L23 12l-11 6zm0 5 2.8-1.5L12 20l8.2-4.5L23 17l-11 6z"/>',
  ),
  ants: pictogram(
    '<path d="M2 4h13v13H2zM7 9h14v13H7z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/>',
  ),
  htcondor: pictogram(
    '<path d="M8 1h8v6H8zM1 16h6v6H1zm8 0h6v6H9zm8 0h6v6h-6zM11 8h2v2h8v5h-2v-3h-6v3h-2v-3H5v3H3v-5h8z"/>',
  ),
  playwright: pictogram(
    '<path fill-rule="evenodd" d="M1 3q6 2 12 0v3H8v9Q1 14 1 3zm2 4 3 1 .5-2L3 5zm7 1q6 2 13 0 0 12-6.5 15Q10 20 10 8zm2 3v2l3 1v-2zm6 1v2l3-1v-2zm-5 4q3.5 7 7 0-3.5 2-7 0z"/>',
  ),
};
