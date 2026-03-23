/**
 * Time helpers used across widgets.
 */

/**
 * Returns the day-of-year (1–366) for a given Date (or today).
 */
export function dayOfYear(date = new Date()) {
  const start = new Date(date.getFullYear(), 0, 0);
  const diff = date - start + (start.getTimezoneOffset() - date.getTimezoneOffset()) * 60 * 1000;
  const oneDay = 1000 * 60 * 60 * 24;
  return Math.floor(diff / oneDay);
}

/**
 * Format hours and minutes as a locale-aware time string.
 */
export function formatTime(date = new Date(), use24h = false) {
  return date.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    hour12: !use24h,
  });
}

/**
 * Returns a friendly date string like "Monday, March 23".
 */
export function formatDate(date = new Date()) {
  return date.toLocaleDateString([], {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });
}

/**
 * Returns today's date string in YYYY-MM-DD format (for daily resets).
 */
export function todayKey(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

/**
 * Returns fractional hours (0–24) for the current time.
 */
export function fractionalHour(date = new Date()) {
  return date.getHours() + date.getMinutes() / 60;
}
