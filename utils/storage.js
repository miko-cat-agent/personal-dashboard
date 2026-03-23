/**
 * Thin localStorage wrapper with JSON serialization.
 */

export function get(key, fallback = null) {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function set(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage quota exceeded or unavailable — fail silently
  }
}

export function remove(key) {
  try {
    localStorage.removeItem(key);
  } catch {
    // fail silently
  }
}
