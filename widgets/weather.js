/**
 * Weather widget — Open-Meteo API, geolocation, 30-min cache.
 * Mounts into #widget-weather.
 */

import { get, set } from '../utils/storage.js';

const CACHE_KEY = 'weather_cache';
const GEO_KEY   = 'weather_geo';
const CACHE_TTL = 30 * 60 * 1000; // 30 minutes

const WMO_CODES = {
  0:  { label: 'Clear Sky',         icon: '☀️' },
  1:  { label: 'Mainly Clear',      icon: '🌤️' },
  2:  { label: 'Partly Cloudy',     icon: '⛅' },
  3:  { label: 'Overcast',          icon: '☁️' },
  45: { label: 'Foggy',             icon: '🌫️' },
  48: { label: 'Icy Fog',           icon: '🌫️' },
  51: { label: 'Light Drizzle',     icon: '🌦️' },
  53: { label: 'Moderate Drizzle',  icon: '🌦️' },
  55: { label: 'Dense Drizzle',     icon: '🌧️' },
  61: { label: 'Slight Rain',       icon: '🌧️' },
  63: { label: 'Moderate Rain',     icon: '🌧️' },
  65: { label: 'Heavy Rain',        icon: '🌧️' },
  71: { label: 'Slight Snow',       icon: '❄️' },
  73: { label: 'Moderate Snow',     icon: '❄️' },
  75: { label: 'Heavy Snow',        icon: '🌨️' },
  77: { label: 'Snow Grains',       icon: '🌨️' },
  80: { label: 'Slight Showers',    icon: '🌦️' },
  81: { label: 'Moderate Showers',  icon: '🌧️' },
  82: { label: 'Violent Showers',   icon: '⛈️' },
  85: { label: 'Snow Showers',      icon: '🌨️' },
  86: { label: 'Heavy Snow Showers',icon: '🌨️' },
  95: { label: 'Thunderstorm',      icon: '⛈️' },
  96: { label: 'Thunderstorm + Hail',icon:'⛈️' },
  99: { label: 'Thunderstorm + Hail',icon:'⛈️' },
};

function wmo(code) {
  return WMO_CODES[code] || { label: 'Unknown', icon: '🌡️' };
}

function tempUnit() {
  // Use metric unless user locale prefers imperial (US, Liberia, Myanmar)
  const locale = navigator.language || 'en-US';
  return ['en-US', 'en-LR', 'my'].some(l => locale.startsWith(l.split('-')[0]) && locale.includes('-US') || locale === l)
    ? 'fahrenheit'
    : 'celsius';
}

function displayUnit() {
  return tempUnit() === 'fahrenheit' ? '°F' : '°C';
}

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function initWeather() {
  const container = document.getElementById('widget-weather');
  if (!container) return;

  container.innerHTML = renderLoading();
  loadWeather(container);
}

function renderLoading() {
  return `
    <div class="widget-header">
      <span class="widget-icon">🌤️</span>
      <h2 class="widget-title">Weather</h2>
    </div>
    <div class="weather-loading">
      <div class="spinner"></div>
      <p>Getting location…</p>
    </div>
  `;
}

function renderError(msg) {
  return `
    <div class="widget-header">
      <span class="widget-icon">🌤️</span>
      <h2 class="widget-title">Weather</h2>
    </div>
    <div class="weather-error">
      <p>${msg}</p>
      <button class="btn-retry" onclick="window.__retryWeather && window.__retryWeather()">Retry</button>
    </div>
  `;
}

function renderWeather(data, unit) {
  const current = data.current;
  const daily   = data.daily;
  const info = wmo(current.weather_code);
  const unitStr = unit === 'fahrenheit' ? '°F' : '°C';

  const forecastDays = [0, 1, 2].map(i => {
    const date = new Date(daily.time[i]);
    const dayName = i === 0 ? 'Today' : DAY_NAMES[date.getDay()];
    const icon = wmo(daily.weather_code[i]).icon;
    return `
      <div class="forecast-day">
        <span class="forecast-name">${dayName}</span>
        <span class="forecast-icon">${icon}</span>
        <span class="forecast-temp">
          <span class="forecast-hi">${Math.round(daily.temperature_2m_max[i])}${unitStr}</span>
          <span class="forecast-lo">${Math.round(daily.temperature_2m_min[i])}${unitStr}</span>
        </span>
      </div>
    `;
  }).join('');

  return `
    <div class="widget-header">
      <span class="widget-icon">${info.icon}</span>
      <h2 class="widget-title">Weather</h2>
    </div>
    <div class="weather-current">
      <div class="weather-temp">${Math.round(current.temperature_2m)}${unitStr}</div>
      <div class="weather-desc">${info.label}</div>
      <div class="weather-meta">
        <span>Feels like ${Math.round(current.apparent_temperature)}${unitStr}</span>
        <span>💧 ${current.relative_humidity_2m}%</span>
        <span>💨 ${Math.round(current.wind_speed_10m)} km/h</span>
      </div>
    </div>
    <div class="weather-forecast">${forecastDays}</div>
  `;
}

async function loadWeather(container) {
  window.__retryWeather = () => {
    container.innerHTML = renderLoading();
    loadWeather(container);
  };

  // Check cache
  const cached = get(CACHE_KEY);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
    container.innerHTML = renderWeather(cached.data, cached.unit);
    return;
  }

  // Get geolocation
  let lat, lon;
  const geo = get(GEO_KEY);
  if (geo) {
    lat = geo.lat;
    lon = geo.lon;
  } else {
    try {
      const pos = await new Promise((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 8000 });
      });
      lat = pos.coords.latitude;
      lon = pos.coords.longitude;
      set(GEO_KEY, { lat, lon });
    } catch {
      container.innerHTML = renderError('Location access denied. Allow location to see weather.');
      return;
    }
  }

  // Fetch from Open-Meteo
  const unit = tempUnit();
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}`
    + `&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code`
    + `&daily=temperature_2m_max,temperature_2m_min,weather_code`
    + `&temperature_unit=${unit}&wind_speed_unit=kmh&forecast_days=3&timezone=auto`;

  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error('API error');
    const data = await res.json();
    set(CACHE_KEY, { data, timestamp: Date.now(), unit, lat, lon });
    container.innerHTML = renderWeather(data, unit);
  } catch {
    container.innerHTML = renderError('Could not fetch weather data.');
  }
}
