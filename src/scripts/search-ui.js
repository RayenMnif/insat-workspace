import { highlightSegments, indexEntry } from './search-core.js';

const TYPE_ICON = { Workspace: 'folder', Subject: 'book', Resource: 'file', Video: 'video', Drive: 'folder' };

export function loadIndex(root = '') {
  return fetch(`${root}assets/search-index.json`)
    .then((response) => {
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return response.json();
    })
    .then((data) => data.map(indexEntry));
}

export function makeIcon(name) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('class', 'icon');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
  use.setAttribute('href', `#icon-${name}`);
  svg.append(use);
  return svg;
}

function setHighlighted(el, text, query) {
  for (const segment of highlightSegments(text, query)) {
    if (segment.match) {
      const mark = document.createElement('mark');
      mark.textContent = segment.text;
      el.append(mark);
    } else {
      el.append(segment.text);
    }
  }
}

export function resultItem(entry, query, root = '') {
  const li = document.createElement('li');
  const link = document.createElement('a');
  link.className = 'search-result';
  link.href = entry.external ? entry.url : `${root}${entry.url}`;

  const icon = document.createElement('span');
  icon.className = 'result-icon';
  icon.append(makeIcon(TYPE_ICON[entry.type] || 'file'));

  const content = document.createElement('span');
  content.className = 'result-content';
  const title = document.createElement('span');
  title.className = 'result-title';
  setHighlighted(title, entry.title, query);
  const meta = document.createElement('span');
  meta.className = 'result-meta';
  const type = document.createElement('span');
  type.className = 'result-type';
  type.textContent = entry.type;
  const metaText = document.createElement('span');
  setHighlighted(metaText, entry.meta, query);
  meta.append(type, metaText);
  content.append(title, meta);

  const arrow = makeIcon(entry.external ? 'external' : 'arrow-right');
  arrow.classList.add('result-arrow');
  link.append(icon, content, arrow);

  if (entry.external) {
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    const hint = document.createElement('span');
    hint.className = 'visually-hidden';
    hint.textContent = ' (opens in new tab)';
    link.append(hint);
  }
  li.append(link);
  return li;
}
