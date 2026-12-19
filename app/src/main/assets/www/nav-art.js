const NAV_ART = {
  map: `<path d="M5 28 24 8l19 20v14H5z" fill="#e7aa53" stroke="#70421f" stroke-width="2.5" stroke-linejoin="round"/><path d="M9 27 24 12l15 15" fill="none" stroke="#fff1c4" stroke-width="3"/><path d="M5 29h38" stroke="#70421f" stroke-width="2.5"/><path d="M18 42V29h12v13" fill="#ab6e3a" stroke="#70421f" stroke-width="2"/><path d="M17 19h14M24 14v10" stroke="#15675d" stroke-width="2"/><circle cx="13" cy="34" r="2" fill="#fff4cb"/><circle cx="35" cy="34" r="2" fill="#fff4cb"/>`,
  guide: `<path d="M5 10q10-3 19 3 9-6 19-3v29q-10-3-19 3-9-6-19-3z" fill="#f7d681" stroke="#73472a" stroke-width="2.5" stroke-linejoin="round"/><path d="M24 13v29M9 16q6-1 11 2M9 23q6-1 11 2M28 18q5-3 11-2M28 25q5-3 11-2" fill="none" stroke="#1a7166" stroke-width="2" stroke-linecap="round"/><path d="m19 33 4-5 5 5" fill="none" stroke="#cb673a" stroke-width="2.5" stroke-linecap="round"/>`,
  shop: `<path d="M13 8h22v13c0 8-5 13-11 13S13 29 13 21z" fill="#f8bf48" stroke="#794917" stroke-width="2.5"/><path d="M13 13H6v6c0 7 4 10 10 9m19-15h7v6c0 7-4 10-10 9" fill="none" stroke="#794917" stroke-width="2.5"/><path d="M24 34v6m-9 3h18" stroke="#794917" stroke-width="4" stroke-linecap="round"/><path d="m24 13 2.2 4.5 5 .7-3.6 3.5.9 5-4.5-2.4-4.5 2.4.9-5-3.6-3.5 5-.7z" fill="#fff1b8" stroke="#b57928" stroke-width="1"/>`,
  settings: `<circle cx="24" cy="24" r="15" fill="#79c7af" stroke="#315e57" stroke-width="2.5"/><path d="M15 16h18M15 24h18M15 32h18" stroke="#fff6df" stroke-width="3" stroke-linecap="round"/><circle cx="21" cy="16" r="3.5" fill="#f4bc50" stroke="#70451d" stroke-width="1.5"/><circle cx="29" cy="24" r="3.5" fill="#f4bc50" stroke="#70451d" stroke-width="1.5"/><circle cx="19" cy="32" r="3.5" fill="#f4bc50" stroke="#70451d" stroke-width="1.5"/>`
};

document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.nav-btn[data-nav]').forEach(button => {
    const svg = button.querySelector('svg');
    if (!svg || !NAV_ART[button.dataset.nav]) return;
    svg.setAttribute('viewBox', '0 0 48 48');
    svg.removeAttribute('stroke');
    svg.innerHTML = NAV_ART[button.dataset.nav];
  });
});
