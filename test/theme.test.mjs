import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';

const script = await readFile(new URL('../src/scripts/theme.js', import.meta.url), 'utf8');

function setup(saved = null, storageBlocked = false) {
  const attributes = new Map();
  const events = {};
  const windowEvents = {};
  const select = { value: '', addEventListener: (name, handler) => { events[name] = handler; } };
  const control = { hidden: true };
  const storage = {
    getItem: () => saved,
    setItem: (key, value) => { saved = value; },
    removeItem: () => { saved = null; },
  };
  const document = {
    documentElement: {
      setAttribute: (key, value) => attributes.set(key, value),
      removeAttribute: (key) => attributes.delete(key),
    },
    addEventListener: (name, handler) => { events[name] = handler; },
    querySelector: (selector) => selector === '[data-theme-control]' ? control : select,
  };
  const context = {
    document,
    window: { addEventListener: (name, handler) => { windowEvents[name] = handler; } },
    get localStorage() {
      if (storageBlocked) throw new Error('Storage unavailable');
      return storage;
    },
  };
  runInNewContext(script, context);
  events.DOMContentLoaded();
  return { attributes, events, windowEvents, select, control, saved: () => saved };
}

test('theme preference is restored and changes persist', () => {
  const state = setup('dark');
  assert.equal(state.attributes.get('data-theme'), 'dark');
  assert.equal(state.select.value, 'dark');
  assert.equal(state.control.hidden, false);
  state.select.value = 'light';
  state.events.change();
  assert.equal(state.attributes.get('data-theme'), 'light');
  assert.equal(state.saved(), 'light');
  state.select.value = 'system';
  state.events.change();
  assert.equal(state.attributes.has('data-theme'), false);
  assert.equal(state.saved(), null);
});

test('theme works without storage and syncs across tabs', () => {
  const state = setup(null, true);
  state.select.value = 'dark';
  state.events.change();
  assert.equal(state.attributes.get('data-theme'), 'dark');
  state.windowEvents.storage({ key: 'insat-color-theme', newValue: 'light' });
  assert.equal(state.select.value, 'light');
  assert.equal(state.attributes.get('data-theme'), 'light');
});