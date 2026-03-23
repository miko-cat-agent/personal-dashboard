/**
 * Quick Links widget — user-configurable bookmarks with favicons.
 * Mounts into #widget-links.
 */

import { get, set } from '../utils/storage.js';

const STORE_KEY = 'quick_links';

const DEFAULTS = [
  { id: 'l1', label: 'GitHub',   url: 'https://github.com' },
  { id: 'l2', label: 'Gmail',    url: 'https://mail.google.com' },
  { id: 'l3', label: 'Calendar', url: 'https://calendar.google.com' },
  { id: 'l4', label: 'Docs',     url: 'https://docs.google.com' },
  { id: 'l5', label: 'YouTube',  url: 'https://youtube.com' },
];

function loadLinks() {
  return get(STORE_KEY, DEFAULTS);
}

function saveLinks(links) {
  set(STORE_KEY, links);
}

function uid() {
  return `link-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
}

function favicon(url) {
  try {
    const domain = new URL(url).hostname;
    return `https://www.google.com/s2/favicons?domain=${domain}&sz=32`;
  } catch {
    return '';
  }
}

let editMode = false;

export function initLinks() {
  const container = document.getElementById('widget-links');
  if (!container) return;
  render(container);
}

function render(container) {
  const links = loadLinks();

  container.innerHTML = `
    <div class="widget-header">
      <span class="widget-icon">🔗</span>
      <h2 class="widget-title">Quick Links</h2>
      <button class="links-edit-toggle" id="links-edit-toggle" title="${editMode ? 'Done' : 'Edit'}">
        ${editMode ? '✓ Done' : '✏️ Edit'}
      </button>
    </div>

    <ul class="links-list" id="links-list">
      ${links.map(link => renderLink(link)).join('')}
    </ul>

    ${editMode ? renderAddForm() : ''}
  `;

  container.querySelector('#links-edit-toggle').addEventListener('click', () => {
    editMode = !editMode;
    render(container);
  });

  if (editMode) {
    attachEditEvents(container, links);
  }
}

function renderLink(link) {
  const fav = favicon(link.url);
  if (editMode) {
    return `
      <li class="links-item links-item--edit" data-id="${link.id}">
        ${fav ? `<img class="links-favicon" src="${fav}" alt="" loading="lazy"/>` : '<span class="links-favicon-placeholder">🌐</span>'}
        <span class="links-label">${escapeHtml(link.label)}</span>
        <button class="links-delete" data-id="${link.id}" aria-label="Remove">✕</button>
      </li>
    `;
  }
  const safeUrl = isSafeUrl(link.url) ? link.url : '#';
  return `
    <li class="links-item">
      <a class="links-anchor" href="${escapeAttr(safeUrl)}" target="_blank" rel="noopener noreferrer">
        ${fav ? `<img class="links-favicon" src="${fav}" alt="" loading="lazy"/>` : '<span class="links-favicon-placeholder">🌐</span>'}
        <span class="links-label">${escapeHtml(link.label)}</span>
      </a>
    </li>
  `;
}

function renderAddForm() {
  return `
    <form class="links-add-form" id="links-add-form">
      <input type="text"  class="links-input" id="links-add-label" placeholder="Label" maxlength="30" required />
      <input type="url"   class="links-input" id="links-add-url"   placeholder="https://…" required />
      <button type="submit" class="links-add-btn">Add</button>
    </form>
  `;
}

function attachEditEvents(container, links) {
  // Delete buttons
  container.querySelectorAll('.links-delete').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.id;
      saveLinks(links.filter(l => l.id !== id));
      render(container);
    });
  });

  // Add form
  const form = container.querySelector('#links-add-form');
  if (form) {
    form.addEventListener('submit', e => {
      e.preventDefault();
      const label = container.querySelector('#links-add-label').value.trim();
      const url   = container.querySelector('#links-add-url').value.trim();
      if (!label || !url) return;
      if (!isSafeUrl(url)) {
        alert('URL must start with http:// or https://');
        return;
      }
      const updated = loadLinks();
      updated.push({ id: uid(), label, url });
      saveLinks(updated);
      render(container);
    });
  }
}

function escapeHtml(str) {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function escapeAttr(str) {
  return str.replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function isSafeUrl(url) {
  return /^https?:\/\//i.test(url);
}
