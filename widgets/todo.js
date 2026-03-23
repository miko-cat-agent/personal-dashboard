/**
 * Todo widget — add, complete, delete. Micro-delight: 🐾 paw print on completion.
 * Mounts into #widget-todo.
 */

import { get, set } from '../utils/storage.js';

const STORE_KEY = 'todos';

function loadTodos() {
  return get(STORE_KEY, []);
}

function saveTodos(todos) {
  set(STORE_KEY, todos);
}

function uid() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function initTodo() {
  const container = document.getElementById('widget-todo');
  if (!container) return;

  container.innerHTML = `
    <div class="widget-header">
      <span class="widget-icon">✅</span>
      <h2 class="widget-title">To-Do</h2>
    </div>
    <form class="todo-form" id="todo-form">
      <input
        type="text"
        class="todo-input"
        id="todo-input"
        placeholder="Add a task…"
        autocomplete="off"
        maxlength="120"
      />
      <button type="submit" class="todo-add-btn" aria-label="Add task">+</button>
    </form>
    <ul class="todo-list" id="todo-list"></ul>
    <div class="todo-footer" id="todo-footer"></div>
  `;

  renderList();

  document.getElementById('todo-form').addEventListener('submit', e => {
    e.preventDefault();
    const input = document.getElementById('todo-input');
    const text = input.value.trim();
    if (!text) return;

    const todos = loadTodos();
    todos.unshift({ id: uid(), text, done: false, createdAt: Date.now() });
    saveTodos(todos);
    input.value = '';
    renderList();
  });
}

function renderList() {
  const list   = document.getElementById('todo-list');
  const footer = document.getElementById('todo-footer');
  if (!list) return;

  const todos = loadTodos();
  const hasCompleted = todos.some(t => t.done);

  if (todos.length === 0) {
    list.innerHTML = `<li class="todo-empty">Nothing here yet — add a task above!</li>`;
  } else {
    list.innerHTML = todos.map(todo => `
      <li class="todo-item${todo.done ? ' todo-item--done' : ''}" data-id="${todo.id}">
        <button class="todo-check" aria-label="${todo.done ? 'Undo' : 'Complete'}" data-action="toggle" data-id="${todo.id}">
          ${todo.done ? '✓' : ''}
        </button>
        <span class="todo-text">${escapeHtml(todo.text)}</span>
        <button class="todo-delete" aria-label="Delete" data-action="delete" data-id="${todo.id}">✕</button>
      </li>
    `).join('');
  }

  footer.innerHTML = hasCompleted
    ? `<button class="btn-clear-done" id="btn-clear-done">Clear completed</button>`
    : '';

  // Event delegation
  list.onclick = handleListClick;
  if (hasCompleted) {
    document.getElementById('btn-clear-done').onclick = () => {
      saveTodos(loadTodos().filter(t => !t.done));
      renderList();
    };
  }
}

function handleListClick(e) {
  const btn = e.target.closest('[data-action]');
  if (!btn) return;

  const id     = btn.dataset.id;
  const action = btn.dataset.action;
  let todos    = loadTodos();

  if (action === 'toggle') {
    const todo = todos.find(t => t.id === id);
    if (!todo) return;
    todo.done = !todo.done;
    saveTodos(todos);

    if (todo.done) {
      const item = document.querySelector(`.todo-item[data-id="${id}"]`);
      if (item) spawnPaw(item);
    }
    renderList();
  }

  if (action === 'delete') {
    saveTodos(todos.filter(t => t.id !== id));
    renderList();
  }
}

function spawnPaw(itemEl) {
  const paw = document.createElement('span');
  paw.className = 'todo-paw';
  paw.textContent = '🐾';
  itemEl.appendChild(paw);
  // Remove after animation completes
  paw.addEventListener('animationend', () => paw.remove());
}

function escapeHtml(str) {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
