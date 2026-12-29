const TYPE_ORDER = { Workspace: 0, Subject: 1, Drive: 2, Resource: 3, Video: 4 };

export function normalize(value) {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/’/g, "'");
}

const tokenize = (query) => normalize(query).split(/\s+/).filter(Boolean);

export function indexEntry(entry) {
  const tags = Array.isArray(entry.tags) ? entry.tags.join(' ') : '';
  return {
    ...entry,
    haystack: normalize(`${entry.title} ${entry.meta} ${entry.type} ${tags}`),
  };
}

export function highlightSegments(text, query) {
  const tokens = tokenize(query);
  if (!tokens.length || !text) return [{ text, match: false }];
  let normalized = '';
  const map = [];
  for (let i = 0; i < text.length; i += 1) {
    const char = normalize(text[i]);
    for (let j = 0; j < char.length; j += 1) {
      normalized += char[j];
      map.push(i);
    }
  }
  map.push(text.length);
  const marks = new Array(text.length).fill(false);
  for (const token of tokens) {
    let start = 0;
    let index;
    while ((index = normalized.indexOf(token, start)) !== -1) {
      for (let i = map[index]; i < map[index + token.length]; i += 1) marks[i] = true;
      start = index + token.length;
    }
  }
  const segments = [];
  let start = 0;
  for (let i = 1; i <= text.length; i += 1) {
    if (i === text.length || marks[i] !== marks[start]) {
      segments.push({ text: text.slice(start, i), match: marks[start] });
      start = i;
    }
  }
  return segments;
}

const byRank = (a, b) =>
  a.score - b.score ||
  (TYPE_ORDER[a.entry.type] ?? 9) - (TYPE_ORDER[b.entry.type] ?? 9) ||
  a.entry.title.localeCompare(b.entry.title, 'fr', { sensitivity: 'base' });

export function findMatches(entries, query) {
  const tokens = tokenize(query);
  if (!tokens.length) return [];
  const full = tokens.join(' ');
  return entries
    .filter((entry) => tokens.every((token) => entry.haystack.includes(token)))
    .map((entry) => {
      const title = normalize(entry.title);
      let score = 3;
      if (title.startsWith(full)) score = 0;
      else if (title.includes(full)) score = 1;
      else if (tokens.every((token) => title.includes(token))) score = 2;
      return { entry, score };
    })
    .sort(byRank);
}

// Edit distance where swapping two neighbouring letters counts as one typo.
function typos(a, b) {
  let beforePrevious = [];
  let previous = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i += 1) {
    const row = [i];
    for (let j = 1; j <= b.length; j += 1) {
      row[j] = Math.min(previous[j] + 1, row[j - 1] + 1, previous[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) row[j] = Math.min(row[j], beforePrevious[j - 2] + 1);
    }
    beforePrevious = previous;
    previous = row;
  }
  return previous[b.length];
}

export function findCloseMatches(entries, query) {
  const tokens = tokenize(query);
  if (!tokens.length) return [];
  return entries
    .map((entry) => {
      const words = entry.haystack.split(/[^\p{L}\p{N}]+/u).filter(Boolean);
      let score = 0;
      for (const token of tokens) {
        if (entry.haystack.includes(token)) continue;
        const allowed = token.length < 4 ? 0 : token.length < 8 ? 1 : 2;
        const best = Math.min(...words.map((word) => (Math.abs(word.length - token.length) > allowed ? Infinity : typos(token, word))));
        if (best > allowed) return null;
        score += best;
      }
      return { entry, score };
    })
    .filter(Boolean)
    .sort(byRank);
}
