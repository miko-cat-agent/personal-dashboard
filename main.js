/**
 * main.js — Bootstraps all widgets and manages the ambient background.
 */

import { initClock }    from './widgets/clock.js';
import { initWeather }  from './widgets/weather.js';
import { initTodo }     from './widgets/todo.js';
import { initQuote }    from './widgets/quote.js';
import { initPomodoro } from './widgets/pomodoro.js';
import { initLinks }    from './widgets/links.js';
import { get, set }     from './utils/storage.js';
import { fractionalHour } from './utils/time.js';

// ── Theme ────────────────────────────────────────────────────────────────────

function initTheme() {
  const saved = get('theme', 'dark');
  applyTheme(saved);

  document.getElementById('theme-toggle').addEventListener('click', () => {
    const current = document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
    const next = current === 'light' ? 'dark' : 'light';
    applyTheme(next);
    set('theme', next);
  });
}

function applyTheme(theme) {
  if (theme === 'light') {
    document.documentElement.dataset.theme = 'light';
    document.getElementById('theme-toggle').textContent = '☀️ Light';
  } else {
    delete document.documentElement.dataset.theme;
    document.getElementById('theme-toggle').textContent = '🌙 Dark';
  }
}

// ── Ambient Background ────────────────────────────────────────────────────────

/**
 * Gradient schedule keyed by fractional hour (0–24).
 * Each entry: { topColor, bottomColor }
 */
const GRADIENT_SCHEDULE = [
  { hour:  0, top: '#0F0E17', bottom: '#1a1030' },  // midnight
  { hour:  5, top: '#1a1030', bottom: '#2d1b4e' },  // pre-dawn
  { hour:  6, top: '#2d1b4e', bottom: '#6b3a7a' },  // dawn
  { hour:  8, top: '#1a2a4a', bottom: '#2d4a7a' },  // morning
  { hour: 12, top: '#0d1f3c', bottom: '#1a3a5c' },  // midday
  { hour: 17, top: '#2d1b0e', bottom: '#8B3A1A' },  // late afternoon
  { hour: 18, top: '#3d1a08', bottom: '#FF7A2F' },  // sunset
  { hour: 20, top: '#1a0d2e', bottom: '#2d1545' },  // dusk
  { hour: 22, top: '#120c28', bottom: '#0F0E17' },  // night
  { hour: 24, top: '#0F0E17', bottom: '#1a1030' },  // next midnight
];

function interpolateColor(c1, c2, t) {
  const parse = hex => {
    const h = hex.replace('#', '');
    return [
      parseInt(h.substring(0, 2), 16),
      parseInt(h.substring(2, 4), 16),
      parseInt(h.substring(4, 6), 16),
    ];
  };
  const [r1, g1, b1] = parse(c1);
  const [r2, g2, b2] = parse(c2);
  const r = Math.round(r1 + (r2 - r1) * t);
  const g = Math.round(g1 + (g2 - g1) * t);
  const b = Math.round(b1 + (b2 - b1) * t);
  return `rgb(${r},${g},${b})`;
}

function getAmbientColors(fh) {
  // Find the two surrounding entries
  let prev = GRADIENT_SCHEDULE[0];
  let next = GRADIENT_SCHEDULE[GRADIENT_SCHEDULE.length - 1];

  for (let i = 0; i < GRADIENT_SCHEDULE.length - 1; i++) {
    if (fh >= GRADIENT_SCHEDULE[i].hour && fh < GRADIENT_SCHEDULE[i + 1].hour) {
      prev = GRADIENT_SCHEDULE[i];
      next = GRADIENT_SCHEDULE[i + 1];
      break;
    }
  }

  const span = next.hour - prev.hour;
  const t = span > 0 ? (fh - prev.hour) / span : 0;

  return {
    top:    interpolateColor(prev.top,    next.top,    t),
    bottom: interpolateColor(prev.bottom, next.bottom, t),
  };
}

function updateAmbientBackground() {
  const fh = fractionalHour();
  const { top, bottom } = getAmbientColors(fh);

  const el = document.getElementById('ambient-bg');
  if (el) {
    el.style.background = `linear-gradient(160deg, ${top} 0%, ${bottom} 100%)`;
  }
}

function initAmbientBackground() {
  updateAmbientBackground();
  setInterval(updateAmbientBackground, 60_000);
}

// ── Bootstrap ─────────────────────────────────────────────────────────────────

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initAmbientBackground();

  initClock();
  initWeather();
  initTodo();
  initQuote();
  initPomodoro();
  initLinks();
});
