/*
 ╔══════════════════════════════════════════════════════════════════╗
 ║  KEYS & CODE  ·  tests/streak.test.js                            ║
 ║                                                                  ║
 ║  The daily streak counts days in a row.                          ║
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

const DAY = 24 * 60 * 60 * 1000;
const START = new Date(2026, 11, 4, 12, 0, 0).getTime(); // 4 December 2026, noon, local time

const storedStreak = (trainer) => JSON.parse(trainer.saved.get('kk-streak'));

/* ══════════════════════════════════════════════════════════════════════
   1. Counting days
   ══════════════════════════════════════════════════════════════════════ */

test('a finished lesson starts the streak, the next day extends it, a gap resets it', (context) => {
  context.mock.timers.enable({ apis: ['Date'], now: START });
  const trainer = createTrainer();

  trainer.play('t-py');
  assert.deepEqual(storedStreak(trainer), { last: '2026-12-04', count: 1, best: 1 });

  trainer.play('t-js'); // a second lesson on the same day changes nothing
  assert.equal(storedStreak(trainer).count, 1);

  context.mock.timers.setTime(START + DAY);
  trainer.play('t-c');
  assert.deepEqual(storedStreak(trainer), { last: '2026-12-05', count: 2, best: 2 });

  context.mock.timers.setTime(START + 4 * DAY);
  trainer.play('t-go');
  assert.deepEqual(storedStreak(trainer), { last: '2026-12-08', count: 1, best: 2 });
});

/* ══════════════════════════════════════════════════════════════════════
   2. What does not count
   ══════════════════════════════════════════════════════════════════════ */

test('skipping every step is not practice', (context) => {
  context.mock.timers.enable({ apis: ['Date'], now: START });
  const trainer = createTrainer();

  trainer.select('v-debug'); // a lesson made only of shortcut steps
  for (let guard = 0; !trainer.session().done && guard < 100; guard++) trainer.press('Esc');

  assert.ok(trainer.session().done);
  assert.equal(trainer.saved.has('kk-streak'), false);
});

test('broken saved data does not stop the trainer', () => {
  const trainer = createTrainer({ saved: new Map([['kk-streak', '{oops'], ['kk-best', '[1,2']]) });
  const session = trainer.play('t-py');
  assert.ok(session.done);
});
