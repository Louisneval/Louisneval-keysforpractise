/*
 ╔══════════════════════════════════════════════════════════════════╗
 ║  KEYS & CODE  ·  tests/progress.test.js                          ║
 ║                                                                  ║
 ║  A lesson finished on one system counts on the other too.        ║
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

const savedWith = (results) => new Map([['kk-best', JSON.stringify(results)]]);

/** The sidebar button of one lesson. */
const buttonOf = (trainer, id) => trainer.sidebar().match(new RegExp(`<button[^>]*data-lesson="${id}"[\\s\\S]*?</button>`))?.[0] ?? '';

/* ══════════════════════════════════════════════════════════════════════
   1. Switching between Mac and Windows
   ══════════════════════════════════════════════════════════════════════ */

test('a terminal lesson done on Mac still shows as done on Windows', () => {
  const trainer = createTrainer({ saved: savedWith({ 't-py|mac': { speed: 29, seconds: 44 } }) });
  trainer.state.platform = 'mac';
  trainer.select('t-py');
  assert.match(buttonOf(trainer, 't-py'), /is-done/);
  assert.doesNotMatch(buttonOf(trainer, 't-py'), /on Mac/);

  trainer.state.platform = 'win';
  trainer.select('t-py');
  const button = buttonOf(trainer, 't-py');
  assert.match(button, /is-done/);
  assert.match(button, /29 WPM/);
  assert.match(button, /on Mac/, 'it says where the result comes from');
});

test('the result of the current system wins over the other one', () => {
  const trainer = createTrainer({
    saved: savedWith({ 'v-hello|mac': { speed: 10, seconds: 60 }, 'v-hello|win': { speed: 20, seconds: 30 } }),
  });
  trainer.state.platform = 'win';
  trainer.select('v-hello');
  const button = buttonOf(trainer, 'v-hello');
  assert.match(button, /20 WPM/);
  assert.doesNotMatch(button, /on Mac/);
});

test('a lesson that was never finished stays not started', () => {
  const trainer = createTrainer({ saved: savedWith({ 't-py|mac': { speed: 29, seconds: 44 } }) });
  trainer.state.platform = 'win';
  trainer.select('t-js');
  assert.doesNotMatch(buttonOf(trainer, 't-js'), /is-done/);
});

test('finishing a lesson on one system does not overwrite the other system', () => {
  const trainer = createTrainer({ saved: savedWith({ 't-py|mac': { speed: 29, seconds: 44 } }) });
  trainer.state.platform = 'win';
  trainer.play('t-py');
  const stored = JSON.parse(trainer.saved.get('kk-best'));
  assert.equal(stored['t-py|mac'].speed, 29);
  assert.ok(stored['t-py|win']);
});
