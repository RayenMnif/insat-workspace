import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';

const script = await readFile(new URL('../src/scripts/theme.js', import.meta.url), 'utf8');

function setup(saved = null, storageBlocked = false) {
  const attributes = new Map();
  const events = {};
  const windowEvents = {};
  const button = {
    hidden: true,
    title: '',
    attributes: {},
    setAttribute(name, value) { this.attributes[name] = value; },
    addEventListener: (name, handler) => { events[name] = handler; },
  };
  const meta = { content: '' };
  const storage = {
    getItem: () => saved,
    setItem: (key, value) => { saved = value; },
    removeItem: () => { saved = null; },
  };
  const switches = [];
  const document = {
    dispatchEvent: (event) => { switches.push(event.detail); },
    documentElement: {
      setAttribute: (key, value) => attributes.set(key, value),
      removeAttribute: (key) => attributes.delete(key),
    },
    addEventListener: (name, handler) => { events[name] = handler; },
    querySelector: (selector) => {
      if (selector === '[data-theme-toggle]') return button;
      if (selector === 'meta[name="theme-color"]') return meta;
      return null;
    },
  };
  const context = {
    CustomEvent,
    document,
    window: { addEventListener: (name, handler) => { windowEvents[name] = handler; } },
    get localStorage() {
      if (storageBlocked) throw new Error('Storage unavailable');
      return storage;
    },
  };
  runInNewContext(script, context);
  events.DOMContentLoaded();
  return { attributes, events, windowEvents, button, meta, switches, saved: () => saved };
}

test('theme defaults to light and toggles with the icon button', () => {
  const state = setup();
  assert.equal(state.attributes.get('data-theme'), 'light');
  assert.equal(state.button.hidden, false);
  assert.equal(state.button.attributes['aria-pressed'], 'false');
  assert.equal(state.button.attributes['aria-label'], 'Switch to dark theme');
  state.events.click();
  assert.equal(state.attributes.get('data-theme'), 'dark');
  assert.equal(state.saved(), 'dark');
  assert.equal(state.button.attributes['aria-pressed'], 'true');
  assert.equal(state.button.attributes['aria-label'], 'Switch to light theme');
  assert.equal(state.meta.content, '#14191d');
  state.events.click();
  assert.equal(state.attributes.get('data-theme'), 'light');
  assert.equal(state.saved(), 'light');
  assert.equal(state.meta.content, '#830709');
});

test('saved dark theme is restored', () => {
  const state = setup('dark');
  assert.equal(state.attributes.get('data-theme'), 'dark');
  assert.equal(state.button.attributes['aria-pressed'], 'true');
});

test('only a click on the theme button tells the study character', () => {
  const state = setup('dark');
  state.windowEvents.pageshow();
  assert.deepEqual(state.switches, []);
  state.events.click();
  state.events.click();
  assert.deepEqual(state.switches, ['light', 'dark']);
});

test('page restore reapplies the saved theme over stale markup', () => {
  const state = setup('dark');
  state.attributes.set('data-theme', 'light');
  state.windowEvents.pageshow();
  assert.equal(state.attributes.get('data-theme'), 'dark');
  state.events.click();
  state.windowEvents.pageshow();
  assert.equal(state.attributes.get('data-theme'), 'light');
  assert.equal(state.button.attributes['aria-pressed'], 'false');
});

test('theme works without storage and syncs across tabs', () => {
  const state = setup(null, true);
  state.events.click();
  assert.equal(state.attributes.get('data-theme'), 'dark');
  state.windowEvents.storage({ key: 'insat-color-theme', newValue: 'light' });
  assert.equal(state.attributes.get('data-theme'), 'light');
  assert.equal(state.button.attributes['aria-pressed'], 'false');
});
