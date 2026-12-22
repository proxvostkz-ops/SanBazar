const NAV_ART = {
  dictionary: `<g stroke="#694421" stroke-width="2.3" stroke-linejoin="round"><path fill="#1a988a" d="M5 8h29v34H5z"/><path fill="#ffe7a4" d="M10 5h27v33H10z"/><path fill="#ffbd4d" d="M14 5v33"/><path stroke="#965129" d="M19 12h12m-12 6h9"/><circle cx="30" cy="28" r="10" fill="#a7ede2"/><path stroke-width="5" d="m37 35 7 8"/><path d="M25 28q0-5 5-5" fill="none" stroke="#fff"/></g>`,
  map: `<path d="M5 28 24 8l19 20v14H5z" fill="#e7aa53" stroke="#70421f" stroke-width="2.5" stroke-linejoin="round"/><path d="M9 27 24 12l15 15" fill="none" stroke="#fff1c4" stroke-width="3"/><path d="M5 29h38" stroke="#70421f" stroke-width="2.5"/><path d="M18 42V29h12v13" fill="#ab6e3a" stroke="#70421f" stroke-width="2"/><path d="M17 19h14M24 14v10" stroke="#15675d" stroke-width="2"/><circle cx="13" cy="34" r="2" fill="#fff4cb"/><circle cx="35" cy="34" r="2" fill="#fff4cb"/>`,
  guide: `<path d="M5 10q10-3 19 3 9-6 19-3v29q-10-3-19 3-9-6-19-3z" fill="#f7d681" stroke="#73472a" stroke-width="2.5" stroke-linejoin="round"/><path d="M24 13v29M9 16q6-1 11 2M9 23q6-1 11 2M28 18q5-3 11-2M28 25q5-3 11-2" fill="none" stroke="#1a7166" stroke-width="2" stroke-linecap="round"/><path d="m19 33 4-5 5 5" fill="none" stroke="#cb673a" stroke-width="2.5" stroke-linecap="round"/>`,
  shop: `<path d="M13 8h22v13c0 8-5 13-11 13S13 29 13 21z" fill="#f8bf48" stroke="#794917" stroke-width="2.5"/><path d="M13 13H6v6c0 7 4 10 10 9m19-15h7v6c0 7-4 10-10 9" fill="none" stroke="#794917" stroke-width="2.5"/><path d="M24 34v6m-9 3h18" stroke="#794917" stroke-width="4" stroke-linecap="round"/><path d="m24 13 2.2 4.5 5 .7-3.6 3.5.9 5-4.5-2.4-4.5 2.4.9-5-3.6-3.5 5-.7z" fill="#fff1b8" stroke="#b57928" stroke-width="1"/>`,
  settings: `<circle cx="24" cy="24" r="15" fill="#79c7af" stroke="#315e57" stroke-width="2.5"/><path d="M15 16h18M15 24h18M15 32h18" stroke="#fff6df" stroke-width="3" stroke-linecap="round"/><circle cx="21" cy="16" r="3.5" fill="#f4bc50" stroke="#70451d" stroke-width="1.5"/><circle cx="29" cy="24" r="3.5" fill="#f4bc50" stroke="#70451d" stroke-width="1.5"/><circle cx="19" cy="32" r="3.5" fill="#f4bc50" stroke="#70451d" stroke-width="1.5"/>`
};

document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.nav-btn[data-nav],#top-settings').forEach(button => {
    const svg = button.querySelector('svg');
    if (!svg || !NAV_ART[button.dataset.nav]) return;
    svg.setAttribute('viewBox', '0 0 48 48');
    svg.removeAttribute('stroke');
    svg.innerHTML = NAV_ART[button.dataset.nav];
  });
});

// Shared glyphs for settings, playback and training statistics.
const UI_PATHS = {
  sound:'M3 9h4l5-4v14l-5-4H3z M16 8q4 4 0 8 M19 5q7 7 0 14',
  mute:'M3 9h4l5-4v14l-5-4H3z M16 9l6 6m0-6-6 6',
  voice:'M9 6a3 3 0 1 1 6 0v6a3 3 0 1 1-6 0z M5 11a7 7 0 0 0 14 0 M12 18v4m-4 0h8',
  vibe:'M7 4h10v16H7z M4 8v8M1 10v4M20 8v8m3-6v4M11 17h2',
  colors:'M12 3a9 9 0 0 0 0 18c5 0-2-7 5-7 8 0 3-11-5-11z M7 12h.5M10 8h.5M15 8h.5',
  compass:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0z M8 16l2-6 6-2-2 6z',
  shield:'M12 2l9 4v4q0 8-9 12-9-4-9-12V6z M8 11l3 3 5-5',
  slow:'M3 15a7 7 0 0 1 14 0H3z M17 13a3 3 0 1 1 3 3h-3z M6 16v2m9-2v2M2 13l2 1',
  fast:'M14 2L4 14h7l-1 8 10-13h-7z',
  prices:'M3 4h10l9 9-9 9-10-10z M7 8a1 1 0 1 0 2 0 1 1 0 1 0-2 0',
  safe:'M4 10h16v11H4z M7 10V7a5 5 0 0 1 10 0v3 M12 14v3',
  basic:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  years:'M3 6h18v15H3z M3 10h18M8 3v5M16 3v5M8 15h3m3 0h2',
  phones:'M6 3h12v18H6z M10 17h4',
  tenge:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M8 8h8m-8 3h8m-4 0v6',
  search:'M16 10a6 6 0 1 1-12 0 6 6 0 1 1 12 0 M15 15l6 6'
};
function uiIcon(name){
  return '<svg class="ui-icon" aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" fill="none"><path d="'+UI_PATHS[name]+'"/></svg>';
}
