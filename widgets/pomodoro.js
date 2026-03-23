/**
 * Pomodoro Timer — 25/5 cycles, ring progress, session count, optional sound.
 * Mounts into #widget-pomodoro.
 */

import { get, set } from '../utils/storage.js';
import { todayKey } from '../utils/time.js';

const WORK_SECS  = 25 * 60;
const BREAK_SECS = 5 * 60;
const COUNT_KEY  = 'pomodoro_count';
const SOUND_KEY  = 'pomodoro_sound';

let timerState = {
  mode:      'work',   // 'work' | 'break'
  remaining: WORK_SECS,
  running:   false,
  interval:  null,
};

export function initPomodoro() {
  const container = document.getElementById('widget-pomodoro');
  if (!container) return;

  container.innerHTML = buildHTML();
  attachEvents(container);
  updateDisplay();
}

function buildHTML() {
  return `
    <div class="widget-header">
      <span class="widget-icon">🍅</span>
      <h2 class="widget-title">Pomodoro</h2>
      <button class="pomo-sound-toggle" id="pomo-sound-toggle" title="Toggle sound">
        ${isSoundOn() ? '🔔' : '🔕'}
      </button>
    </div>

    <div class="pomo-ring-wrap">
      <svg class="pomo-ring" viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
        <circle class="pomo-ring-track" cx="60" cy="60" r="52"/>
        <circle class="pomo-ring-fill"  cx="60" cy="60" r="52" id="pomo-ring-fill"/>
      </svg>
      <div class="pomo-time" id="pomo-time">25:00</div>
    </div>

    <div class="pomo-mode" id="pomo-mode">Work</div>

    <div class="pomo-controls">
      <button class="pomo-btn pomo-btn--reset" id="pomo-reset" title="Reset">↺</button>
      <button class="pomo-btn pomo-btn--main"  id="pomo-start">Start</button>
      <button class="pomo-btn pomo-btn--skip"  id="pomo-skip"  title="Skip">⏭</button>
    </div>

    <div class="pomo-sessions">
      <span class="pomo-sessions-label">Sessions today:</span>
      <span class="pomo-sessions-count" id="pomo-sessions-count">${getTodayCount()}</span>
    </div>
  `;
}

function attachEvents(container) {
  container.querySelector('#pomo-start').addEventListener('click', toggleTimer);
  container.querySelector('#pomo-reset').addEventListener('click', resetTimer);
  container.querySelector('#pomo-skip').addEventListener('click', skipPhase);
  container.querySelector('#pomo-sound-toggle').addEventListener('click', toggleSound);
}

function toggleTimer() {
  if (timerState.running) {
    pauseTimer();
  } else {
    startTimer();
  }
}

function startTimer() {
  timerState.running = true;
  timerState.interval = setInterval(() => {
    timerState.remaining--;
    if (timerState.remaining <= 0) {
      onPhaseComplete();
    }
    updateDisplay();
  }, 1000);
  updateStartBtn();
}

function pauseTimer() {
  clearInterval(timerState.interval);
  timerState.running = false;
  updateStartBtn();
}

function resetTimer() {
  clearInterval(timerState.interval);
  timerState.running  = false;
  timerState.remaining = timerState.mode === 'work' ? WORK_SECS : BREAK_SECS;
  updateDisplay();
  updateStartBtn();
}

function skipPhase() {
  clearInterval(timerState.interval);
  timerState.running = false;
  switchMode();
  updateDisplay();
  updateStartBtn();
}

function onPhaseComplete() {
  clearInterval(timerState.interval);
  timerState.running = false;

  if (timerState.mode === 'work') {
    incrementCount();
    updateSessionCount();
  }

  playSound();
  switchMode();
  updateDisplay();
  updateStartBtn();

  // Flash the ring to draw attention
  const fill = document.getElementById('pomo-ring-fill');
  if (fill) {
    fill.classList.add('pomo-ring-flash');
    fill.addEventListener('animationend', () => fill.classList.remove('pomo-ring-flash'), { once: true });
  }
}

function switchMode() {
  timerState.mode = timerState.mode === 'work' ? 'break' : 'work';
  timerState.remaining = timerState.mode === 'work' ? WORK_SECS : BREAK_SECS;
}

// ── Display ──────────────────────────────────────────────────────────────────

function updateDisplay() {
  const timeEl = document.getElementById('pomo-time');
  const modeEl = document.getElementById('pomo-mode');
  const fill   = document.getElementById('pomo-ring-fill');

  const total = timerState.mode === 'work' ? WORK_SECS : BREAK_SECS;
  const elapsed = total - timerState.remaining;
  const progress = elapsed / total;

  if (timeEl) timeEl.textContent = formatSecs(timerState.remaining);
  if (modeEl) modeEl.textContent = timerState.mode === 'work' ? 'Work' : 'Break';

  if (fill) {
    const circumference = 2 * Math.PI * 52; // r=52
    const dashOffset = circumference * (1 - progress);
    fill.style.strokeDasharray  = `${circumference}`;
    fill.style.strokeDashoffset = `${dashOffset}`;
    fill.style.stroke = timerState.mode === 'work' ? 'var(--accent)' : 'var(--success)';
  }
}

function updateStartBtn() {
  const btn = document.getElementById('pomo-start');
  if (btn) btn.textContent = timerState.running ? 'Pause' : 'Start';
}

function updateSessionCount() {
  const el = document.getElementById('pomo-sessions-count');
  if (el) el.textContent = getTodayCount();
}

// ── Session count ─────────────────────────────────────────────────────────────

function getTodayCount() {
  const data = get(COUNT_KEY, {});
  const today = todayKey();
  return data.date === today ? data.count : 0;
}

function incrementCount() {
  const today = todayKey();
  const data  = get(COUNT_KEY, {});
  const count = data.date === today ? data.count + 1 : 1;
  set(COUNT_KEY, { date: today, count });
}

// ── Sound ─────────────────────────────────────────────────────────────────────

function isSoundOn() {
  return get(SOUND_KEY, true);
}

function toggleSound() {
  const on = !isSoundOn();
  set(SOUND_KEY, on);
  const btn = document.getElementById('pomo-sound-toggle');
  if (btn) btn.textContent = on ? '🔔' : '🔕';
}

function playSound() {
  if (!isSoundOn()) return;
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    osc.frequency.setValueAtTime(660, ctx.currentTime + 0.15);
    gain.gain.setValueAtTime(0.3, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.6);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.6);
  } catch {
    // Audio not available — ignore
  }
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function formatSecs(s) {
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}
