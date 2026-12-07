/*
 ╔══════════════════════════════════════════════════════════════════╗
 ║  KEYS & CODE  ·  tests/learn.test.js                             ║
 ║                                                                  ║
 ║  The Learn lessons are well formed, and the commit check works.  ║
 ║                                                                  ║
 ║  Author    LouisNeval                                            ║
 ║  Created   December 2026                                         ║
 ║  License   MIT                                                   ║
 ╚══════════════════════════════════════════════════════════════════╝
*/

'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

vm.runInThisContext(fs.readFileSync(path.join(__dirname, '..', 'learn', 'learn-lessons.js'), 'utf8'), { filename: 'learn-lessons.js' });

const STEP_TYPES = ['text', 'code', 'compare', 'github', 'quiz', 'try', 'rename', 'remember'];

/* ══════════════════════════════════════════════════════════════════════
   1. Lesson data
   ══════════════════════════════════════════════════════════════════════ */

const READY = LEARN_LESSONS.filter(({ soon }) => !soon);

test('lesson ids are unique and every lesson has a category, a title and a summary', () => {
  const ids = LEARN_LESSONS.map(({ id }) => id);
  assert.equal(new Set(ids).size, ids.length);
  const categories = LEARN_CATEGORIES.map(({ id }) => id);
  for (const lesson of LEARN_LESSONS) {
    assert.ok(categories.includes(lesson.category), `${lesson.id} has an unknown category`);
    assert.ok(lesson.title && lesson.summary, `${lesson.id} needs a title and a summary`);
  }
});

test('ready lessons have steps and a reading time, announcements have neither', () => {
  for (const lesson of READY) {
    assert.ok(lesson.steps.length > 0 && lesson.minutes > 0, `${lesson.id} is not ready`);
  }
  for (const lesson of LEARN_LESSONS.filter(({ soon }) => soon)) {
    assert.equal(lesson.steps, undefined, `${lesson.id} says coming soon but has steps`);
  }
});

test('every category has at least one lesson, ready or announced', () => {
  for (const { id } of LEARN_CATEGORIES) assert.ok(LEARN_LESSONS.some(({ category }) => category === id), id);
});

test('every step has a known type', () => {
  for (const lesson of READY) {
    for (const step of lesson.steps) assert.ok(STEP_TYPES.includes(step.type), `${lesson.id}: unknown step type ${step.type}`);
  }
});

test('every quiz has exactly one right answer and a reason for each option', () => {
  for (const lesson of READY) {
    for (const quiz of lesson.steps.filter(({ type }) => type === 'quiz')) {
      assert.equal(quiz.options.filter(({ correct }) => correct).length, 1, quiz.question);
      for (const option of quiz.options) assert.ok(option.why, `${quiz.question}: an option has no reason`);
    }
  }
});

/* ══════════════════════════════════════════════════════════════════════
   2. The commit check
   ══════════════════════════════════════════════════════════════════════ */

test('a subject and a body pass', () => {
  assert.equal(checkCommit('git commit -m "docs: add install steps" -m "New users did not know how to start."').ok, true);
  assert.equal(checkCommit("git commit -m 'fix: stop the timer' -m 'It kept running.' -m 'Closes #12'").ok, true);
});

test('the example in the lesson passes', () => {
  const command = LEARN_LESSONS[0].steps.find(({ text }) => text?.startsWith('git commit')).text;
  assert.equal(checkCommit(command).ok, true);
});

test('each mistake gets its own message', () => {
  const long = 'x'.repeat(51);
  const cases = [
    ['commit -m "a" -m "b"', 'Start with git commit'],
    ['git commit', 'Add the subject'],
    ['git commit -m ""', 'empty'],
    [`git commit -m "${long}" -m "why"`, '51 characters'],
    ['git commit -m "fix: it." -m "why"', 'full stop'],
    ['git commit -m "fix: it"', 'second -m'],
    ['git commit -m "fix: it" -m ""', 'second -m is empty'],
  ];
  for (const [command, expected] of cases) {
    const result = checkCommit(command);
    assert.equal(result.ok, false, command);
    assert.match(result.message, new RegExp(expected), command);
  }
});

/* ══════════════════════════════════════════════════════════════════════
   3. The name check
   ══════════════════════════════════════════════════════════════════════ */

test('good names for the active users pass', () => {
  for (const name of ['activeUsers', 'activeUserCount', 'active_users', 'totalActiveUsers']) {
    assert.equal(checkName(name).ok, true, name);
  }
});

test('good names that show it is a number get no extra tip', () => {
  assert.doesNotMatch(checkName('activeUserCount').message, /Ending it with Count/);
  assert.match(checkName('activeUsers').message, /Ending it with Count/);
});

test('vague or broken names get a hint', () => {
  const cases = [
    ['', 'Type a name'],
    ['two words', 'no spaces'],
    ['1st', 'does not start with a digit'],
    ['x', 'does not say what it holds'],
    ['count', 'does not say what it holds'],
    ['customers', 'active users'],
  ];
  for (const [name, expected] of cases) {
    const result = checkName(name);
    assert.equal(result.ok, false, name);
    assert.match(result.message, new RegExp(expected), name);
  }
});
