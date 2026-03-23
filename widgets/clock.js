/**
 * Clock widget — analog SVG clock face + digital readout.
 * Mounts into #widget-clock.
 */

import { formatDate } from '../utils/time.js';

export function initClock() {
  const container = document.getElementById('widget-clock');
  if (!container) return;

  container.innerHTML = `
    <div class="clock-inner">
      <svg class="clock-face" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
        <!-- Outer ring -->
        <circle cx="100" cy="100" r="96" class="clock-ring"/>

        <!-- Hour tick marks -->
        ${buildTicks()}

        <!-- Hands -->
        <line class="clock-hand clock-hand--hour"   id="hand-hour"   x1="100" y1="100" x2="100" y2="48"  stroke-linecap="round"/>
        <line class="clock-hand clock-hand--minute" id="hand-minute" x1="100" y1="100" x2="100" y2="30"  stroke-linecap="round"/>
        <line class="clock-hand clock-hand--second" id="hand-second" x1="100" y1="112" x2="100" y2="22"  stroke-linecap="round"/>

        <!-- Center dot -->
        <circle cx="100" cy="100" r="4" class="clock-center"/>
      </svg>

      <div class="clock-digital" id="clock-digital">00:00</div>
      <div class="clock-date" id="clock-date"></div>
    </div>
  `;

  tick();
  setInterval(tick, 1000);
}

function buildTicks() {
  let svg = '';
  for (let i = 0; i < 60; i++) {
    const angle = (i / 60) * 360;
    const isHour = i % 5 === 0;
    const inner = isHour ? 82 : 88;
    const outer = 94;
    const rad = (angle - 90) * (Math.PI / 180);
    const x1 = 100 + inner * Math.cos(rad);
    const y1 = 100 + inner * Math.sin(rad);
    const x2 = 100 + outer * Math.cos(rad);
    const y2 = 100 + outer * Math.sin(rad);
    svg += `<line x1="${x1.toFixed(2)}" y1="${y1.toFixed(2)}" x2="${x2.toFixed(2)}" y2="${y2.toFixed(2)}" class="${isHour ? 'clock-tick clock-tick--hour' : 'clock-tick'}"/>`;
  }
  return svg;
}

function rotateHand(id, deg) {
  const el = document.getElementById(id);
  if (!el) return;
  el.setAttribute('transform', `rotate(${deg}, 100, 100)`);
}

function tick() {
  const now = new Date();
  const h = now.getHours() % 12;
  const m = now.getMinutes();
  const s = now.getSeconds();

  const hourDeg   = (h / 12) * 360 + (m / 60) * 30;
  const minuteDeg = (m / 60) * 360 + (s / 60) * 6;
  const secondDeg = (s / 60) * 360;

  rotateHand('hand-hour', hourDeg);
  rotateHand('hand-minute', minuteDeg);
  rotateHand('hand-second', secondDeg);

  const digitalEl = document.getElementById('clock-digital');
  if (digitalEl) {
    digitalEl.textContent = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  const dateEl = document.getElementById('clock-date');
  if (dateEl) {
    dateEl.textContent = formatDate(now);
  }
}
