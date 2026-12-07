/*
 ╔══════════════════════════════════════════════════════════════════╗
 ║  KEYS & CODE  ·  tests/helpers/trainer.js                        ║
 ║                                                                  ║
 ║  Loads the trainer in Node, with a tiny fake page.               ║
 ║                                                                  ║
 ║  Author    LouisNeval                                            ║
 ║  Created   December 2026                                         ║
 ║  License   MIT                                                   ║
 ╚══════════════════════════════════════════════════════════════════╝
*/

'use strict';

const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.join(__dirname, '..', '..');

/* ══════════════════════════════════════════════════════════════════════
   1. A tiny fake page
   ══════════════════════════════════════════════════════════════════════ */

const fakeElement = () => ({
  innerHTML: '',
  textContent: '',
  hidden: true,
  checked: false,
  scrollTop: 0,
  scrollHeight: 0,
  dataset: {},
  classList: { toggle() {}, add() {}, remove() {} },
  setAttribute() {},
  focus() {},
});

const KEY_CODES = {
  Tab: 'Tab', Enter: 'Enter', Space: 'Space', Esc: 'Escape', Up: 'ArrowUp', Down: 'ArrowDown',
  Left: 'ArrowLeft', Right: 'ArrowRight', Home: 'Home', End: 'End',
  '.': 'Period', ',': 'Comma', '-': 'Minus', '`': 'Backquote', '/': 'Slash',
};

const codeOf = (key) => {
  if (/^[A-Z]$/.test(key)) return `Key${key}`;
  if (/^[0-9]$/.test(key)) return `Digit${key}`;
  return KEY_CODES[key] ?? key;
};

/* ══════════════════════════════════════════════════════════════════════
   2. Loading the scripts
   ══════════════════════════════════════════════════════════════════════ */

let dataLoaded = false;

/** highlight.js and lessons.js declare top-level constants, so they can be loaded only once per process. */
const loadData = () => {
  if (dataLoaded) return;
  for (const file of ['highlight.js', 'lessons.js']) {
    vm.runInThisContext(fs.readFileSync(path.join(ROOT, 'practice', file), 'utf8'), { filename: file });
  }
  dataLoaded = true;
};

/** app.js keeps everything private, so the tests add one line at its very end to reach the state. */
const loadApp = () => {
  const source = fs.readFileSync(path.join(ROOT, 'practice', 'app.js'), 'utf8');
  const hooked = source.replace(
    /selectLesson\('t-py'\);\s*\}\)\(\);\s*$/,
    "selectLesson('t-py');\n  globalThis.__trainer = { state, LESSONS, selectLesson };\n})();",
  );
  if (hooked === source) throw new Error('The end of app.js changed: update loadApp() in tests/helpers/trainer.js');
  vm.runInThisContext(hooked, { filename: 'app.js' });
  return globalThis.__trainer;
};

/* ══════════════════════════════════════════════════════════════════════
   3. The trainer
   ══════════════════════════════════════════════════════════════════════ */

/**
 * Starts the trainer on a fake page. `saved` is a Map that plays the browser's
 * localStorage, so a test can look at what was stored.
 */
const createTrainer = ({ saved = new Map() } = {}) => {
  const elements = {};
  let onKeyDown;

  globalThis.document = {
    documentElement: { dataset: {} },
    querySelector: (selector) => (elements[selector] ??= fakeElement()),
    addEventListener() {},
    activeElement: null,
  };
  globalThis.window = {
    addEventListener: (type, handler) => {
      if (type === 'keydown') onKeyDown = handler;
    },
  };
  // Newer Node versions already have a read-only `navigator`, so it is replaced, not assigned.
  Object.defineProperty(globalThis, 'navigator', { value: { platform: 'MacIntel' }, configurable: true, writable: true });
  globalThis.localStorage = {
    getItem: (name) => saved.get(name) ?? null,
    setItem: (name, value) => saved.set(name, String(value)),
  };
  globalThis.setInterval = () => 0;

  loadData();
  const { state, LESSONS, selectLesson } = loadApp();

  const keyEvent = (fields) => ({
    key: '', code: '', ctrlKey: false, metaKey: false, altKey: false, shiftKey: false,
    isComposing: false, preventDefault() {}, getModifierState: () => false, ...fields,
  });

  /** Presses a shortcut such as "Ctrl+K" or "Shift+Alt+Down". */
  const press = (shortcut) => {
    const parts = shortcut.split('+');
    const last = parts.at(-1);
    const event = { key: last, code: codeOf(last) };
    for (const modifier of parts.slice(0, -1)) {
      if (modifier === 'Ctrl') event.ctrlKey = true;
      if (modifier === 'Cmd') event.metaKey = true;
      if (modifier === 'Shift') event.shiftKey = true;
      if (modifier === 'Alt') event.altKey = true;
    }
    onKeyDown(keyEvent(event));
  };

  /** Types text character by character. A newline is the Enter key. */
  const type = (text) => {
    for (const char of text) onKeyDown(keyEvent({ key: char === '\n' ? 'Enter' : char }));
  };

  /** Types a terminal line and sends it. */
  const typeLine = (text) => {
    type(text);
    onKeyDown(keyEvent({ key: 'Enter' }));
  };

  const trainer = {
    state,
    lessons: LESSONS,
    saved,
    select: selectLesson,
    press,
    /** Sends a key event as it is, for keyboards that differ from a US one. */
    pressRaw: (fields) => onKeyDown(keyEvent(fields)),
    type,
    typeLine,
    /** The HTML of the lesson area. */
    stage: () => elements['#stage'].innerHTML,
    /** The HTML of the lesson list. */
    sidebar: () => elements['#side'].innerHTML,
    session: () => state.session,

    /** Plays a whole lesson without a mistake. `nanoKeys` is the way the nano save step is answered. */
    play(id, { nanoKeys = ['Ctrl+O', 'Enter', 'Ctrl+X'] } = {}) {
      selectLesson(id);
      const session = state.session;
      for (let guard = 0; !session.done && guard < 500; guard++) {
        const item = session.items[session.index];
        if (item.kind === 'keys') item.keys.split(' ').forEach(press);
        else if (item.kind === 'nano-save') nanoKeys.forEach(press);
        else if (item.submit) typeLine(item.text);
        else type(item.text);
      }
      return session;
    },
  };
  return trainer;
};

module.exports = { createTrainer };
