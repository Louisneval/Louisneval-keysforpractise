/*
 ╔══════════════════════════════════════════════════════════════════╗
 ║  KEYS & CODE  ·  tests/pages.test.js                             ║
 ║                                                                  ║
 ║  Every page links only to files that exist.                      ║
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

const ROOT = path.join(__dirname, '..');
const PAGES = ['index.html', 'learn.html', 'build.html'];

/** Local files a page points to with src="..." or href="...", without the ?v= tag. */
const localFilesOf = (page) => {
  const html = fs.readFileSync(path.join(ROOT, page), 'utf8').replace(/<!--[\s\S]*?-->/g, '');
  return [...html.matchAll(/\b(?:src|href)="([^"#]+)"/g)]
    .map(([, link]) => link.split('?')[0])
    .filter((link) => !/^(https?:)?\/\//.test(link));
};

/* ══════════════════════════════════════════════════════════════════════
   1. Links
   ══════════════════════════════════════════════════════════════════════ */

for (const page of PAGES) {
  test(`${page} links only to files that exist`, () => {
    const files = localFilesOf(page);
    assert.ok(files.length > 0);
    for (const file of files) assert.ok(fs.existsSync(path.join(ROOT, file)), `${page} points to a missing file: ${file}`);
  });
}

test('every page links to every page', () => {
  for (const page of PAGES) {
    for (const other of PAGES) assert.ok(localFilesOf(page).includes(other) || page === other, `${page} has no link to ${other}`);
  }
});
