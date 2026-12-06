/*
 ╔══════════════════════════════════════════════════════════════════╗
 ║  KEYS & CODE  ·  tests/nano.test.js                              ║
 ║                                                                  ║
 ║  The nano save step accepts both ways of saving.                 ║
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

/** Opens the Python lesson and brings it to the nano save step. */
const reachSaveStep = () => {
  const trainer = createTrainer();
  trainer.select('t-py');
  for (const line of ['mkdir hello', 'cd hello', 'nano hello.py']) trainer.typeLine(line);
  trainer.type('print("Hello, World!")');
  return trainer;
};

/* ══════════════════════════════════════════════════════════════════════
   1. Ctrl+O first, then Ctrl+X
   ══════════════════════════════════════════════════════════════════════ */

test('Ctrl+O asks for the file name, Enter writes it, Ctrl+X leaves nano', () => {
  const trainer = reachSaveStep();
  const session = trainer.session();
  assert.equal(session.items[session.index].kind, 'nano-save');
  assert.match(trainer.stage(), /<em>or<\/em>/, 'both ways are offered at the start');

  trainer.press('Ctrl+O');
  assert.match(trainer.stage(), /File Name to Write/);

  trainer.press('Ctrl+X'); // too early: the name has not been confirmed yet
  assert.equal(session.errors, 1);

  trainer.press('Enter');
  assert.match(trainer.stage(), /Wrote 1 line/);
  assert.match(trainer.stage(), /GNU nano/, 'still inside nano until Ctrl+X');

  trainer.press('Ctrl+X');
  assert.doesNotMatch(trainer.stage(), /GNU nano/);
});

/* ══════════════════════════════════════════════════════════════════════
   2. Ctrl+X first, then Y
   ══════════════════════════════════════════════════════════════════════ */

test('Ctrl+X asks to save, Y and Enter write the file and leave nano', () => {
  const trainer = reachSaveStep();
  const session = trainer.session();

  trainer.press('Ctrl+X');
  assert.match(trainer.stage(), /Save modified buffer\?/);
  assert.doesNotMatch(trainer.stage(), /<em>or<\/em>/, 'only Y is offered now');

  trainer.press('Ctrl+O'); // not an answer to the question
  assert.equal(session.errors, 1);
  assert.match(trainer.stage(), /Save modified buffer\?/);

  trainer.press('Y');
  assert.match(trainer.stage(), /File Name to Write: hello\.py/);

  trainer.press('Enter');
  assert.doesNotMatch(trainer.stage(), /GNU nano/);
  assert.equal(session.index, 5);
});

/* ══════════════════════════════════════════════════════════════════════
   3. Skipping with Esc
   ══════════════════════════════════════════════════════════════════════ */

test('Esc skips the save step and the file is still saved', () => {
  const trainer = reachSaveStep();
  trainer.press('Esc');
  trainer.typeLine('cat hello.py');
  assert.match(trainer.stage(), /print\(/);
});

/* ══════════════════════════════════════════════════════════════════════
   4. Tab for indentation
   ══════════════════════════════════════════════════════════════════════ */

test('Tab types the four spaces of an indent in one key press', () => {
  const trainer = createTrainer();
  trainer.select('t-c');
  for (const line of ['mkdir hello', 'cd hello', 'nano hello.c']) trainer.typeLine(line);
  trainer.type('#include <stdio.h>\n\nint main() {\n');

  const session = trainer.session();
  const before = session.typed.length;
  trainer.press('Tab');
  assert.equal(session.typed.length, before + 4);
  assert.equal(session.errors, 0);

  trainer.press('Tab'); // the next character is not a space: nothing happens
  assert.equal(session.typed.length, before + 4);
});
