/*
 ╔══════════════════════════════════════════════════════════════════╗
 ║  KEYS & CODE  ·  tests/build.test.js                             ║
 ║                                                                  ║
 ║  The Build projects are well formed.                             ║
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

vm.runInThisContext(fs.readFileSync(path.join(__dirname, '..', 'build', 'build-projects.js'), 'utf8'), { filename: 'build-projects.js' });

const READY = BUILD_PROJECTS.filter(({ soon }) => !soon);

test('project ids are unique and every project has a level, a title and a summary', () => {
  const ids = BUILD_PROJECTS.map(({ id }) => id);
  assert.equal(new Set(ids).size, ids.length);
  const levels = BUILD_LEVELS.map(({ id }) => id);
  for (const project of BUILD_PROJECTS) {
    assert.ok(levels.includes(project.level), `${project.id} has an unknown level`);
    assert.ok(project.title && project.summary, `${project.id} needs a title and a summary`);
  }
});

test('ready projects have what the page shows, announcements have no steps', () => {
  for (const project of READY) {
    assert.ok(project.language && project.minutes > 0, `${project.id}: language and minutes`);
    assert.ok(project.needs.length > 0 && project.result.length > 0, `${project.id}: needs and result`);
    assert.ok(project.steps.length > 0, `${project.id}: no steps`);
  }
  for (const project of BUILD_PROJECTS.filter(({ soon }) => soon)) assert.equal(project.steps, undefined, project.id);
});

test('every step has a goal, a task, an expected result, two hints and a reason (a solution, if it has one, is complete)', () => {
  for (const project of READY) {
    project.steps.forEach((step, index) => {
      const where = `${project.id} step ${index + 1}`;
      assert.ok(step.title && step.goal, `${where}: title and goal`);
      assert.ok(step.task.length > 0, `${where}: task`);
      assert.ok(step.expected.label && step.expected.text, `${where}: expected`);
      assert.equal(step.hints.length, 2, `${where}: two hints`);
      for (const snippet of [].concat(step.solution ?? [])) assert.ok(snippet.label && snippet.text, `${where}: solution`);
      assert.ok(step.why.length > 0, `${where}: why`);
    });
  }
});

test('a worked example has an intro, a label and some code', () => {
  for (const project of READY) {
    for (const step of project.steps.filter(({ example }) => example)) {
      const { intro, label, text } = step.example;
      assert.ok(intro && label && text, `${project.id}: ${step.title} has an incomplete example`);
    }
    if (project.before) assert.ok(project.before.heading && project.before.intro && project.before.text, `${project.id}: before`);
  }
});

test('bonus steps come last, so the project can be finished before them', () => {
  for (const project of READY) {
    const firstBonus = project.steps.findIndex(({ bonus }) => bonus);
    if (firstBonus === -1) continue;
    assert.ok(project.steps.slice(firstBonus).every(({ bonus }) => bonus), `${project.id}: a normal step comes after a bonus step`);
  }
});

test('every level has at least one project, ready or announced', () => {
  for (const { id } of BUILD_LEVELS) assert.ok(BUILD_PROJECTS.some(({ level }) => level === id), id);
});
