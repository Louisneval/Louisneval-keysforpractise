/*
 ╔══════════════════════════════════════════════════════════════════╗
 ║  KEYS & CODE  ·  tests/lessons.test.js                           ║
 ║                                                                  ║
 ║  Every lesson can be finished, on Mac and on Windows.            ║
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

const BROKEN_HTML = /undefined|\[object|NaN/;

const NANO_WAYS = {
  'Ctrl+O, Enter, Ctrl+X': ['Ctrl+O', 'Enter', 'Ctrl+X'],
  'Ctrl+X, Y, Enter': ['Ctrl+X', 'Y', 'Enter'],
};

/* ══════════════════════════════════════════════════════════════════════
   1. Every lesson, from the first key to the results screen
   ══════════════════════════════════════════════════════════════════════ */

for (const platform of ['mac', 'win']) {
  for (const [way, nanoKeys] of Object.entries(NANO_WAYS)) {
    test(`all lessons can be finished on ${platform}, saving nano with ${way}`, () => {
      const trainer = createTrainer();
      trainer.state.platform = platform;
      const problems = [];

      for (const { id } of trainer.lessons) {
        const session = trainer.play(id, { nanoKeys });
        if (!session.done) problems.push(`${id}: not finished`);
        if (session.errors > 0) problems.push(`${id}: ${session.errors} errors`);
        if (BROKEN_HTML.test(trainer.stage())) problems.push(`${id}: broken text on the results screen`);
      }
      assert.deepEqual(problems, []);
    });
  }
}

/* ══════════════════════════════════════════════════════════════════════
   2. Lesson data
   ══════════════════════════════════════════════════════════════════════ */

test('lesson ids are unique and every lesson has a title and a tag', () => {
  const { lessons } = createTrainer();
  const ids = lessons.map(({ id }) => id);
  assert.equal(new Set(ids).size, ids.length);
  for (const lesson of lessons) {
    assert.ok(lesson.title, `${lesson.id} has no title`);
    assert.ok(lesson.tag, `${lesson.id} has no tag`);
  }
});

test('every lesson has an icon', () => {
  const trainer = createTrainer();
  trainer.select(trainer.lessons[0].id);
  for (const { id } of trainer.lessons) {
    trainer.select(id);
    assert.doesNotMatch(trainer.stage(), BROKEN_HTML, id);
  }
});

test('every code snippet has an output to show', () => {
  const trainer = createTrainer();
  for (const lesson of trainer.lessons.filter(({ mode }) => mode === 'code')) {
    const session = trainer.play(lesson.id);
    assert.ok(trainer.stage().includes('class="out"'), `${lesson.id} shows no output`);
    assert.ok(session.lesson.output, `${lesson.id} has no output text`);
  }
  trainer.play('t-py');
  assert.ok(!trainer.stage().includes('class="out"'), 'terminal lessons do not show program output');
});

/* ══════════════════════════════════════════════════════════════════════
   3. The shortcut drill
   ══════════════════════════════════════════════════════════════════════ */

test('the shortcut drill works for many random rounds', () => {
  for (const platform of ['mac', 'win']) {
    const trainer = createTrainer();
    trainer.state.platform = platform;
    for (let round = 0; round < 25; round++) {
      const session = trainer.play('v-drill');
      assert.equal(session.errors, 0);
      assert.equal(session.times.length, 12);
    }
  }
});
