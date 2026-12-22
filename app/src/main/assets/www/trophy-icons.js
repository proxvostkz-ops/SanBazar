// Small vector illustrations of the actual Kazakh objects used in the trophy shelf.
const TROPHY_ART = {
  piala: `<svg viewBox="0 0 64 64" role="img" aria-hidden="true"><defs><linearGradient id="piala-g" x2="0" y2="1"><stop stop-color="#fff7df"/><stop offset="1" stop-color="#e2a967"/></linearGradient></defs><ellipse cx="32" cy="20" rx="23" ry="8" fill="#006a75" stroke="#714321" stroke-width="2"/><path d="M10 21c2 18 10 26 22 26s20-8 22-26c-13 7-31 7-44 0Z" fill="url(#piala-g)" stroke="#714321" stroke-width="2"/><path d="M14 29h36M18 35h28" stroke="#078994" stroke-width="2"/><path d="m22 30 4 5 5-5 5 5 5-5" fill="none" stroke="#b65e27" stroke-width="2"/><path d="M27 47v5m10-5v5M22 53h20" stroke="#714321" stroke-width="3" stroke-linecap="round"/><ellipse cx="32" cy="20" rx="18" ry="4" fill="#fff8e8"/></svg>`,
  baursak: `<svg viewBox="0 0 64 64" role="img" aria-hidden="true"><ellipse cx="32" cy="46" rx="27" ry="10" fill="#17848c" stroke="#6c401d" stroke-width="2"/><ellipse cx="32" cy="44" rx="22" ry="6" fill="#fff6dc"/><path d="M13 34q1-9 9-9 8 1 8 9-1 8-9 8-9 0-8-8Zm15-9q0-9 9-9 9 0 10 9 0 8-10 9-9-1-9-9Zm11 13q0-10 9-10 8 0 9 10-1 8-9 8-9 0-9-8ZM23 38q0-9 9-9 9 0 10 9-1 9-10 9-9 0-9-9Z" fill="#e4a53b" stroke="#a35a1c" stroke-width="2"/><path d="M18 30q3-3 6-1m10-8q3-2 6 0m-11 13q3-2 6 0m10 0q3-2 6 0" fill="none" stroke="#ffe2a1" stroke-width="2" stroke-linecap="round"/></svg>`,
  asyk: `<svg viewBox="0 0 64 64" role="img" aria-hidden="true"><defs><linearGradient id="asyk-g"><stop stop-color="#b86d1b"/><stop offset=".5" stop-color="#ffe393"/><stop offset="1" stop-color="#b96b17"/></linearGradient></defs><path d="M21 9c-6-3-12 0-13 6-1 5 3 10 9 10 4 0 6-1 8 2 2 3 1 7-2 10-2 3-6 2-9 3-6 2-8 7-6 12 3 6 11 7 16 3 3-2 4-6 8-6s6 4 9 6c5 4 13 3 16-3 2-5 0-10-6-12-3-1-7 0-9-3-3-3-4-7-2-10 2-3 4-2 8-2 6 0 10-5 9-10-1-6-7-9-13-6-4 2-5 7-12 7S25 11 21 9Z" fill="url(#asyk-g)" stroke="#8e4d17" stroke-width="2.5"/><path d="M23 24c5 5 13 5 18 0M23 40c5-5 13-5 18 0" fill="none" stroke="#a55b1a" stroke-width="2"/></svg>`,
  dombra: `<svg viewBox="0 0 64 64" role="img" aria-hidden="true"><g transform="rotate(38 32 32)"><path d="M28 4h8v34h-8z" fill="#a45a27" stroke="#603218" stroke-width="2"/><path d="M26 5h12v5H26z" fill="#74401e"/><path d="M24 11h4m8 0h4m-16 7h4m8 0h4" stroke="#6f3819" stroke-width="3" stroke-linecap="round"/><path d="M32 35c-13 0-20 8-20 16 0 7 8 11 20 11s20-4 20-11c0-8-7-16-20-16Z" fill="#d79542" stroke="#673719" stroke-width="2.5"/><circle cx="32" cy="48" r="4" fill="#643319"/><path d="M30 7v48m4-48v48" stroke="#fff0bc" stroke-width="1.2"/><path d="M23 55h18" stroke="#70401e" stroke-width="2"/></g></svg>`,
  takiya: `<svg viewBox="0 0 64 64" role="img" aria-hidden="true"><path d="M8 37C9 20 18 11 32 11s23 9 24 26v9H8Z" fill="#166b70" stroke="#68401d" stroke-width="2.5"/><path d="M8 37h48v11H8z" fill="#b75e2a" stroke="#68401d" stroke-width="2"/><path d="m12 42 5-4 5 4 5-4 5 4 5-4 5 4 5-4 5 4" fill="none" stroke="#ffda75" stroke-width="2"/><path d="M32 15v15m-7-10 7 10 7-10m-20 7 7 7m19-7-7 7" fill="none" stroke="#f2b94c" stroke-width="2"/><path d="M12 49q20 7 40 0" fill="none" stroke="#68401d" stroke-width="2"/><path d="M33 11q8-5 11 2" fill="none" stroke="#d8963f" stroke-width="2"/></svg>`,
  shanyrak: `<svg viewBox="0 0 64 64" role="img" aria-hidden="true"><circle cx="32" cy="32" r="27" fill="#f5c45e" stroke="#995b19" stroke-width="3"/><circle cx="32" cy="32" r="17" fill="#fff1c9" stroke="#995b19" stroke-width="3"/><path d="M32 6v9M32 49v9M6 32h9M49 32h9M13 13l8 8m22 22 8 8M51 13l-8 8M21 43l-8 8" stroke="#995b19" stroke-width="3"/><path d="M22 22h20v20H22zM22 32h20M32 22v20" fill="none" stroke="#b97922" stroke-width="3"/><path d="m22 22 20 20m0-20L22 42" stroke="#d99731" stroke-width="2"/></svg>`
};

const heritageArt={
  torsyk:`<path fill="#b75c2c" d="M27 9h10l-1 10q3 8 12 5l4-6q13 25-10 36l-10 5-10-5Q-1 43 12 18l4 6q9 3 12-5Z"/>
    <path fill="#ffbf51" d="M24 8h16v6H24zM32 24l13 14-13 15-13-15Z"/>
    <path fill="#148b87" d="m32 30 7 8-7 8-7-8Z"/><path fill="none" stroke="#ffdf91" d="M13 30q-1 12 7 16m31-16q1 12-7 16"/>`,
  kamcha:`<path fill="none" stroke-width="7" d="M23 38C49-16 71 26 50 38Q38 45 32 54"/>
    <path stroke="#bf7434" stroke-width="3.6" stroke-dasharray="3 2" fill="none" d="M23 38C49-16 71 26 50 38Q38 45 32 54"/>
    <path fill="#f3b43b" d="m5 53 19-26 9 7-20 25Z"/><path fill="#248b87" d="m9 47 11-15 9 7-11 15Z"/>
    <path stroke="#ffd27c" d="m14 43 7 5m-3-10 7 5"/><path fill="#dc542b" d="m34 49 7 10-11-2Z"/>`,
  samovar:`<path fill="none" stroke-width="5" d="M17 24Q0 17 10 35h11m26-11q17-7 7 11H43"/>
    <path fill="#ffb533" d="M27 5h10v11H27zM14 21Q12 44 26 47l-6 9h24l-6-9q14-3 12-26Z"/>
    <path fill="#fce18a" d="M12 21l6-6h28l6 6ZM17 53h30v5H17z"/>
    <path fill="#188c85" d="M15 27h34l-2 8H17Z"/><path d="M32 34v7h7v4M28 37h8" stroke-width="4"/><path stroke="#fff2ab" d="M20 25v7"/>`,
  saddle:`<path fill="#147f82" d="m7 23 45-3 5 24-25 13L8 44Z"/><path fill="#ffc343" d="m9 33 23 13 23-14v7L32 52 9 40Z"/>
    <path fill="#af5126" d="M4 14q6-5 11 4 18 10 30 0l6-9 8 4-5 15q-21 14-45 0Z"/>
    <path fill="#ffc653" d="m46 17 4-10 11 5-5 9ZM22 33h9v13h-9Z"/>
    <path fill="none" stroke-width="3" d="m26 44-7 12h14Z"/><path stroke="#ffa85c" d="M14 24q13 8 27 1"/>`,
  saukele:`<path fill="#fff5ce" d="M25 21 5 55l13-4 6 7 12-31 11 27 12 2-17-32Z"/>
    <path fill="#df412e" d="M31 10h3l14 32H16Z"/><path fill="#ffcb4a" d="M14 38q18-7 36 0v8q-18-6-36 0Zm18-23 7 12-7 6-7-6Z"/>
    <path fill="#fffcdd" d="M32 13Q19 5 28 2l4 4q8-9 8 1Z"/><circle fill="#13b1b2" cx="32" cy="27" r="3"/>
    <path stroke-width="4" stroke="#e79524" d="M17 46v9m6-11v6m24-4v9m-6-11v6"/>`,
  altyn:`<path fill="#e65528" d="m21 23 9-21 13 21Z"/><path fill="#ffc943" d="m32 6 5 14H27ZM18 22h28v5H18zM22 27h20l-3 10H25Z"/>
    <path fill="#ffc239" d="m24 36-13 5-6 17h54l-6-17-13-5-8 6Z"/><path fill="#c74525" d="m22 37 10 8 10-8-3 20H25Z"/>
    <path fill="none" d="M26 30h2m8 0h2M12 47l9 4m22 0 9-4M14 42l7 4m22 0 7-4"/>
    <path fill="#fdf29a" d="m32 43 5 7-5 6-5-6Z"/>`,
  yurt:`<path fill="#fff0c7" d="M5 31q8-15 20-17V9h14v5q12 2 20 17v21H5Z"/>
    <path fill="#c94b2d" d="M4 28h56v7H4ZM22 10h20v5H22Z"/><path fill="#188d85" d="M5 45h54v7H5z"/>
    <path fill="#f7b343" d="M23 35h18v19H23Z"/><path fill="#70351c" d="M28 40h8v14h-8z"/>
    <path fill="none" d="m17 28 10-13m20 13L37 15"/><path stroke="#ffdb65" d="m10 31 5 1 5-1m24 0 5 1 5-1"/>`,
  kobyz:`<g transform="rotate(18 32 32)"><path fill="#a55223" d="M27 6q10-5 11 4l-3 23q21-9 9 14-11 18-24 0-12-23 9-14Z"/>
    <path fill="#ffe4a4" d="M18 42q14-6 28 0-14 27-28 0Z"/><path d="M22 12h20m-19 6h18M29 45h7"/>
    <path stroke="#f8c565" stroke-width="1.6" d="M31 10v32m3-32v32"/></g><path stroke-width="3" fill="none" d="M7 35Q30 48 58 37"/>`,
  eagle:`<path fill="#a45128" d="M28 25 4 9q0 19 13 26l-6 2 15 4-7 14 13-3 13 3-7-14 15-4-6-2Q60 28 60 9L36 25Z"/>
    <path stroke="#ffb54b" fill="none" d="m9 19 13 10m33-10L42 29M15 29l7 5m27-5-7 5"/>
    <path fill="#ffd37a" d="M23 26q7-17 16-6l5 5-7 3-4 12Z"/><circle cx="34" cy="22" r="1.4"/><path fill="#ff9a1e" d="m37 23 8 2-3 5-6-3Z"/>`
};
