const root = document.documentElement;
const theme = document.querySelector('.theme');

function applyTheme(mode) {
  root.dataset.theme = mode;
  theme.setAttribute('aria-label', mode === 'dark' ? 'Use light theme' : 'Use dark theme');
  document.querySelector('meta[name="theme-color"]').content =
    getComputedStyle(root).getPropertyValue('--paper').trim();
}

applyTheme(root.dataset.theme);
theme.hidden = false;
theme.addEventListener('click', () => {
  applyTheme(root.dataset.theme === 'dark' ? 'light' : 'dark');
  try {
    localStorage.setItem('cort-theme', root.dataset.theme);
  } catch { /* The switch still works for this visit. */ }
});

// Keep preview and local visits out of the existing production analytics property.
if (['cort.dev', 'www.cort.dev'].includes(location.hostname)) {
  const tag = document.createElement('script');
  tag.src = 'https://www.googletagmanager.com/gtag/js?id=G-DF6HL775KS';
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  gtag('js', new Date());
  gtag('config', 'G-DF6HL775KS');
  document.head.append(tag);
}

// A small seamless layer of irregular ink flecks, generated once for this print.
const stamp = document.createElement('canvas');
stamp.width = stamp.height = 240;
const ink = stamp.getContext('2d');
if (ink) {
  for (let i = 0; i < 24000; i++) {
    ink.fillStyle = i % 2 ? '#000' : '#fff';
    ink.fillRect(Math.random() * 240, Math.random() * 240, Math.random() * 1.8, 1);
  }
  root.style.setProperty('--ink-flecks', 'url(' + stamp.toDataURL() + ')');
}
