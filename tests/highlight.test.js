/*
 ╔══════════════════════════════════════════════════════════════════╗
 ║  KEYS & CODE  ·  tests/highlight.test.js                         ║
 ║                                                                  ║
 ║  Which characters are keywords, strings and so on.               ║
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

vm.runInThisContext(fs.readFileSync(path.join(__dirname, '..', 'practice', 'highlight.js'), 'utf8'));

/** The colour kind of the characters of `word`, found inside `text`. */
const kindsOf = (text, language, word) => {
  const kinds = Highlight.tokenize(text, language);
  const start = text.indexOf(word);
  return kinds.slice(start, start + word.length);
};

const allEqual = (kinds, expected) => kinds.every((kind) => kind === expected);

/* ══════════════════════════════════════════════════════════════════════
   1. The result has one kind per character
   ══════════════════════════════════════════════════════════════════════ */

test('there is one kind for every character', () => {
  const text = 'def greet(name):\n    return "hi " + name  # say hi';
  assert.equal(Highlight.tokenize(text, 'py').length, text.length);
});

test('an unknown language gets no colours', () => {
  assert.equal(Highlight.tokenize('anything', 'klingon'), null);
});

/* ══════════════════════════════════════════════════════════════════════
   2. The kinds
   ══════════════════════════════════════════════════════════════════════ */

test('Python: keywords, function calls, strings, numbers and comments', () => {
  const text = 'def run(x): print("a", 42)  # note';
  assert.ok(allEqual(kindsOf(text, 'py', 'def'), 'kw'));
  assert.ok(allEqual(kindsOf(text, 'py', 'print'), 'fn'));
  assert.ok(allEqual(kindsOf(text, 'py', '"a"'), 'str'));
  assert.ok(allEqual(kindsOf(text, 'py', '42'), 'num'));
  assert.ok(allEqual(kindsOf(text, 'py', '# note'), 'com'));
});

test('JavaScript: a comment hides what is inside it', () => {
  const text = 'const n = 5; // if else 7';
  assert.ok(allEqual(kindsOf(text, 'js', 'const'), 'kw'));
  assert.ok(allEqual(kindsOf(text, 'js', '// if else 7'), 'com'));
});

test('SQL: keywords are found in any letter case', () => {
  assert.ok(allEqual(kindsOf('SELECT name FROM users;', 'sql', 'SELECT'), 'kw'));
  assert.ok(allEqual(kindsOf('select name from users;', 'sql', 'from'), 'kw'));
});

test('HTML: tags, attribute values and plain text', () => {
  const text = '<h1 class="a">Hi</h1>';
  assert.ok(allEqual(kindsOf(text, 'html', '"a"'), 'str'));
  assert.ok(allEqual(kindsOf(text, 'html', 'Hi'), ''));
});

test('C: an include line is coloured as one piece', () => {
  const text = '#include <stdio.h>';
  assert.ok(allEqual(kindsOf(text, 'c', '#include'), 'kw'));
  assert.ok(allEqual(kindsOf(text, 'c', '<stdio.h>'), 'str'));
});
