/* Eternal Awe — Adaptive Theme Engine
   • Light/Dark by visitor local time
   • Seasons by hemisphere (geo or fallback Northern)
   • Applies body classes: theme-light / theme-dark + season-spring|summer|autumn|winter
   • No data stored — runs client-side only
*/

/* ===== NAV TOGGLE ===== */
const toggle = document.querySelector('.nav-toggle');
const nav = document.querySelector('#nav');
if (toggle && nav) {
  toggle.addEventListener('click', () => {
    const open = nav.getAttribute('data-open') === 'true';
    nav.setAttribute('data-open', open ? 'false' : 'true');
    toggle.setAttribute('aria-expanded', open ? 'false' : 'true');
  });
}

/* ===== HELPER: month→season (Northern) ===== */
function seasonFromMonth(monthIdx) {
  // 0=Jan
  if ([2,3,4].includes(monthIdx)) return 'spring';
  if ([5,6,7].includes(monthIdx)) return 'summer';
  if ([8,9,10].includes(monthIdx)) return 'autumn';
  return 'winter';
}

/* ===== THEME DECIDER ===== */
function applyTheme(lat) {
  const now = new Date();
  const hour = now.getHours();

  // Light 7 AM – 6:59 PM, else Dark
  const theme = (hour >= 7 && hour < 19) ? 'light' : 'dark';

  // Hemisphere (lat>0 = North, <0 = South)
  const hemi = (typeof lat === 'number' && !isNaN(lat)) ? (lat >= 0 ? 'north' : 'south') : 'north';

  // Adjust month for hemisphere
  const m = now.getMonth();
  let season = seasonFromMonth(m);
  if (hemi === 'south') {
    // shift 6 months
    const altMonth = (m + 6) % 12;
    season = seasonFromMonth(altMonth);
  }

  const body = document.body;
  body.classList.remove('theme-light','theme-dark','season-spring','season-summer','season-autumn','season-winter');
  body.classList.add(`theme-${theme}`, `season-${season}`);
}

/* ===== RUN ===== */
if (navigator.geolocation) {
  navigator.geolocation.getCurrentPosition(
    pos => applyTheme(pos.coords.latitude),
    _err => applyTheme() // fallback Northern
  );
} else {
  applyTheme(); // no geo
}

/* ===== OPTIONAL REFRESH each hour ===== */
setInterval(applyTheme, 60 * 60 * 1000);
