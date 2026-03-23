/**
 * Daily Quote widget — Miko-delivered. One quote per day, rotates by day-of-year.
 * Mounts into #widget-quote.
 */

import { get, set } from '../utils/storage.js';
import { dayOfYear, todayKey } from '../utils/time.js';

const STORE_KEY = 'quote_state';

export async function initQuote() {
  const container = document.getElementById('widget-quote');
  if (!container) return;

  container.innerHTML = `
    <div class="widget-header">
      <span class="widget-icon">🐱</span>
      <h2 class="widget-title">Miko Says…</h2>
    </div>
    <div class="quote-body">
      <div class="spinner"></div>
    </div>
  `;

  try {
    const res = await fetch('./data/quotes.json');
    const quotes = await res.json();
    const quote = pickQuote(quotes);
    renderQuote(container, quote);
  } catch {
    renderQuote(container, { text: 'Every day is a fresh start.', author: 'Miko 🐱' });
  }
}

function pickQuote(quotes) {
  const today = todayKey();
  const saved = get(STORE_KEY);

  if (saved && saved.date === today) {
    // Return the same quote for today
    return quotes[saved.index % quotes.length];
  }

  // Derive index from day-of-year — consistent but not guessable without the quotes array
  const index = dayOfYear() % quotes.length;
  set(STORE_KEY, { date: today, index });
  return quotes[index];
}

function renderQuote(container, quote) {
  container.innerHTML = `
    <div class="widget-header">
      <span class="widget-icon">🐱</span>
      <h2 class="widget-title">Miko Says…</h2>
    </div>
    <div class="quote-body">
      <blockquote class="quote-text">"${escapeHtml(quote.text)}"</blockquote>
      <p class="quote-attribution">— ${escapeHtml(quote.author)}</p>
    </div>
  `;
}

function escapeHtml(str) {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
