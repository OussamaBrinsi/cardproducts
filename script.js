// script.js (module)
const html = document.documentElement;
const themeBtn = document.getElementById('themeToggle');
const announcer = document.getElementById('srAnnouncer');
const metaTheme = document.querySelector('meta[name="theme-color"]');

// Theme: initialize from localStorage or system preference
const THEME_KEY = 'theme';
const prefersDarkMql = window.matchMedia?.('(prefers-color-scheme: dark)');
const stored = localStorage.getItem(THEME_KEY);
const systemPref = prefersDarkMql?.matches ? 'dark' : 'light';
const initialTheme = stored || systemPref;

applyTheme(initialTheme, { announce: false });

// If user hasn't set a preference, react to system changes
if (!stored && prefersDarkMql?.addEventListener) {
  prefersDarkMql.addEventListener('change', (e) => {
    applyTheme(e.matches ? 'dark' : 'light');
  });
}

themeBtn?.addEventListener('click', () => {
  const next = html.dataset.theme === 'dark' ? 'light' : 'dark';
  localStorage.setItem(THEME_KEY, next);
  applyTheme(next);
});

function applyTheme(mode, opts = { announce: true }) {
  html.setAttribute('data-theme', mode);
  // Update ARIA state and label text to reflect current theme
  if (themeBtn) {
    const isDark = mode === 'dark';
    themeBtn.setAttribute('aria-pressed', String(isDark));
    themeBtn.querySelector('.label')?.replaceChildren(document.createTextNode(isDark ? 'Dark' : 'Light'));
  }
  // Update meta theme-color to match computed --bg
  if (metaTheme) {
    const bg = getComputedStyle(document.body).getPropertyValue('--bg').trim();
    metaTheme.setAttribute('content', bg || (mode === 'dark' ? '#0b1020' : '#ffffff'));
  }
  // SR announcement
  if (opts.announce && announcer) {
    announcer.textContent = `${mode.charAt(0).toUpperCase()}${mode.slice(1)} theme enabled`;
  }
}

// Fade-in on scroll with data-stagger support
const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
const items = Array.from(document.querySelectorAll('.fade-in'));
const baseStaggerMs = 150;

items.forEach((el) => {
  const n = Number(el.getAttribute('data-stagger') || 0);
  el.style.transitionDelay = `${Math.max(0, n) * baseStaggerMs}ms`;
});

if (!('IntersectionObserver' in window) || reduceMotion) {
  items.forEach((el) => el.classList.add('in-view'));
} else {
  const io = new IntersectionObserver((entries, obs) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        obs.unobserve(entry.target);
      }
    });
  }, {
    root: null,
    rootMargin: '0px 0px -10% 0px',
    threshold: 0.15,
  });
  items.forEach((el) => io.observe(el));
}

// Optional: demo click handler for "View details"
document.querySelectorAll('.card .btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    if (announcer) announcer.textContent = 'Opening product details…';
    // Hook up your modal/router here
  });
});