/*
 ╔══════════════════════════════════════════════════════════════════╗
 ║  KEYS & CODE  ·  tests/shortcuts.test.js                         ║
 ║                                                                  ║
 ║  Shortcuts work on other keyboard layouts, and the editor shows  ║
 ║  what they did.                                                  ║
 ║                                                                  ║
 ║  Author    LouisNeval                                            ║
 ║  Created   December 2026                                         ║
 ║  License   MIT                                                   ║
 ╚══════════════════════════════════════════════════════════════════╝
*/

'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { createTrainer } = require('./helpers/trainer.js');

/** Plays a lesson up to the step with the given number, answering the earlier steps correctly. */
const playUntil = (trainer, id, platform, stop) => {
  trainer.state.platform = platform;
  trainer.select(id);
  const session = trainer.session();
  while (session.index < stop) {
    const item = session.items[session.index];
    if (item.kind === 'keys') item.keys.split(' ').forEach(trainer.press);
    else trainer.type(item.text);
  }
  return session;
};

/* ══════════════════════════════════════════════════════════════════════
   1. Other keyboard layouts
   ══════════════════════════════════════════════════════════════════════ */

test('Cmd+/ works on a US and on a Finnish keyboard', () => {
  const layouts = {
    US: { key: '/', code: 'Slash', shiftKey: false, metaKey: true },
    Finnish: { key: '/', code: 'Digit7', shiftKey: true, metaKey: true }, // "/" is Shift+7 there
  };
  for (const [name, event] of Object.entries(layouts)) {
    const trainer = createTrainer();
    const session = playUntil(trainer, 'v-lines', 'mac', 2);
    trainer.pressRaw(event);
    assert.equal(session.index, 3, `${name}: the comment step was not accepted`);
    assert.equal(session.errors, 0, name);
  }
});

test('Ctrl+- works on a US and on a Finnish keyboard', () => {
  const layouts = {
    US: { key: '-', code: 'Minus', ctrlKey: true },
    Finnish: { key: '-', code: 'Slash', ctrlKey: true }, // "-" sits where "/" is on a US keyboard
  };
  for (const [name, event] of Object.entries(layouts)) {
    const trainer = createTrainer();
    const session = playUntil(trainer, 'v-nav', 'win', 2);
    trainer.pressRaw(event);
    assert.equal(session.index, 3, `${name}: navigate back was not accepted`);
  }
});

test('a different symbol is still a mistake', () => {
  const trainer = createTrainer();
  const session = playUntil(trainer, 'v-lines', 'mac', 2);
  trainer.pressRaw({ key: '?', code: 'Slash', shiftKey: true, metaKey: true }); // Cmd+Shift+/
  assert.equal(session.index, 2);
  assert.equal(session.errors, 1);
});

/* ══════════════════════════════════════════════════════════════════════
   2. The editor shows what happened
   ══════════════════════════════════════════════════════════════════════ */

test('the tab shows a dot while the file has unsaved changes, and saving clears it', () => {
  const trainer = createTrainer();
  const session = playUntil(trainer, 'v-hello', 'mac', 0);
  assert.equal(session.dirty, false);
  assert.doesNotMatch(trainer.stage(), /class="dirty"/);

  trainer.type('cw');
  assert.equal(session.dirty, true);
  assert.match(trainer.stage(), /class="dirty"/);

  while (session.index < 4) {
    const item = session.items[session.index];
    if (item.kind === 'keys') item.keys.split(' ').forEach(trainer.press);
    else trainer.type(item.text);
  }
  assert.equal(session.dirty, true, 'formatting does not save');

  trainer.press('Cmd+S');
  assert.equal(session.dirty, false);
  assert.doesNotMatch(trainer.stage(), /class="dirty"/);
  assert.match(trainer.stage(), /Program\.cs saved/);
});

test('a shortcut with a message glows once, not on every key press', () => {
  const trainer = createTrainer();
  const session = playUntil(trainer, 'v-hello', 'mac', 4);
  trainer.press('Cmd+S');
  assert.match(trainer.stage(), /class="vs pulse"/);
  trainer.press('Esc'); // any later render
  assert.doesNotMatch(trainer.stage(), /class="vs pulse"/);
  assert.ok(session.items.length > 0);
});

test('building and stopping the debugger print to the output pane', () => {
  const trainer = createTrainer();
  const session = playUntil(trainer, 'v-calc', 'mac', 3);
  trainer.press('Cmd+Shift+B');
  assert.match(session.output, /Build: 1 succeeded/);
  trainer.press('F5');
  trainer.press('Shift+F5');
  assert.match(session.output, /exited with code 0/);
});
