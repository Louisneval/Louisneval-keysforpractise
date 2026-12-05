/*
 ╔══════════════════════════════════════════════════════════════════╗
 ║  KEYS & CODE  ·  highlight.js                                    ║
 ║                                                                  ║
 ║  Syntax colours for the code you type.                           ║
 ║                                                                  ║
 ║  Author    LouisNeval                                            ║
 ║  Created   December 2026                                         ║
 ║  License   MIT                                                   ║
 ╚══════════════════════════════════════════════════════════════════╝
*/

/*
   About
   `Highlight.tokenize(text, language)` looks at the code that has to be typed
   and returns one label per character: 'kw' (keyword), 'str' (string),
   'com' (comment), 'num' (number), 'fn' (function call), 'type' (type name,
   HTML attribute or CSS property) or '' (plain text).
   It returns null for a language it does not know.

   The scanner is small on purpose. It is a regular expression per language,
   not a real parser, which is plenty for short practice snippets.
*/

'use strict';

const Highlight = (() => {
  /* ── Patterns ────────────────────────────────────────────────────────── */

  const DOUBLE_QUOTED = /"(?:\\.|[^"\\\n])*"/.source;
  const SINGLE_QUOTED = /'(?:\\.|[^'\\\n])*'/.source;
  const BACKTICKED = /`(?:\\.|[^`\\])*`/.source;
  const TRIPLE_QUOTED = /"""[\s\S]*?"""|'''[\s\S]*?'''/.source;

  const SLASH_COMMENT = /\/\/[^\n]*|\/\*[\s\S]*?\*\//.source;
  const HASH_COMMENT = /#[^\n]*/.source;
  const DASH_COMMENT = /--[^\n]*|\/\*[\s\S]*?\*\//.source;

  const NUMBER = /\b\d[\w.]*/.source;
  const WORD = /[A-Za-z_]\w*/.source;

  /* ── Keywords ────────────────────────────────────────────────────────── */

  const words = (list) => new Set(list.split(' '));

  const KEYWORDS = {
    py: words(
      'and as assert async await break class continue def del elif else except False finally for from global if import ' +
        'in is lambda None nonlocal not or pass raise return True try while with yield',
    ),
    js: words(
      'async await break case catch class const continue default delete do else export extends false finally for function ' +
        'if import in instanceof let new null of return static super switch this throw true try typeof undefined var void while yield',
    ),
    cs: words(
      'abstract as base bool break case catch char class const continue decimal default do double else enum false finally ' +
        'float for foreach if in int interface internal is long namespace new null object out override private protected public ' +
        'readonly ref return sealed short static string struct switch this throw true try typeof using var virtual void while',
    ),
    java: words(
      'abstract boolean break byte case catch char class continue default do double else enum extends false final finally ' +
        'float for if implements import instanceof int interface long new null package private protected public return short ' +
        'static super switch this throw throws true try void volatile while',
    ),
    cpp: words(
      'auto bool break case catch char class const continue default delete do double else enum false float for if int long ' +
        'namespace new nullptr private public return short signed sizeof static struct switch template this throw true try ' +
        'typedef union unsigned using virtual void while',
    ),
    go: words(
      'break case chan const continue default defer else fallthrough false for func go goto if import interface map nil ' +
        'package range return select struct switch true type var',
    ),
    rust: words(
      'as async await break const continue crate else enum false fn for if impl in let loop match mod move mut pub ref ' +
        'return self Self static struct super trait true type unsafe use where while',
    ),
    sql: words(
      'select from where insert into values update set delete create table drop alter add order by group having join inner ' +
        'left right on as and or not null limit offset distinct count sum avg min max like in is between primary key ' +
        'integer text real default asc desc',
    ),
  };

  /* ── Languages ───────────────────────────────────────────────────────── */

  /**
   * `groups` are the named parts of the pattern, in priority order.
   * Each language ends up as one big regular expression: (?<com>...)|(?<str>...)|...
   */
  const build = (groups) => new RegExp(groups.map(([name, source]) => `(?<${name}>${source})`).join('|'), 'g');

  const cLike = (keywords, strings, extra = []) => ({
    keywords,
    pattern: build([['com', SLASH_COMMENT], ['str', strings], ...extra, ['num', NUMBER], ['word', WORD]]),
  });

  const C_EXTRA = [
    ['hdr', /<[a-z_]{3,}(?:\.h(?:pp)?)?>|<[\w./]+\.h(?:pp)?>/.source], // <stdio.h> or <iostream> of an include line
    ['pre', /#\s*\w+/.source],
  ];

  const LANGUAGES = {
    py: {
      keywords: KEYWORDS.py,
      pattern: build([['com', HASH_COMMENT], ['str', `${TRIPLE_QUOTED}|${DOUBLE_QUOTED}|${SINGLE_QUOTED}`], ['num', NUMBER], ['word', WORD]]),
    },
    js: cLike(KEYWORDS.js, `${DOUBLE_QUOTED}|${SINGLE_QUOTED}|${BACKTICKED}`),
    cs: cLike(KEYWORDS.cs, `${DOUBLE_QUOTED}|${SINGLE_QUOTED}`),
    java: cLike(KEYWORDS.java, `${DOUBLE_QUOTED}|${SINGLE_QUOTED}`),
    c: cLike(KEYWORDS.cpp, `${DOUBLE_QUOTED}|${SINGLE_QUOTED}`, C_EXTRA),
    cpp: cLike(KEYWORDS.cpp, `${DOUBLE_QUOTED}|${SINGLE_QUOTED}`, C_EXTRA),
    go: cLike(KEYWORDS.go, `${DOUBLE_QUOTED}|${SINGLE_QUOTED}|${BACKTICKED}`),
    rust: cLike(KEYWORDS.rust, DOUBLE_QUOTED),
    sql: {
      keywords: KEYWORDS.sql,
      ignoreCase: true,
      pattern: build([['com', DASH_COMMENT], ['str', `${SINGLE_QUOTED}|${DOUBLE_QUOTED}`], ['num', NUMBER], ['word', WORD]]),
    },
    html: {
      pattern: build([
        ['com', /<!--[\s\S]*?-->/.source],
        ['tag', /<\/?[A-Za-z][\w-]*/.source],
        ['str', `${DOUBLE_QUOTED}|${SINGLE_QUOTED}`],
        ['attr', /[A-Za-z-]+(?==)/.source],
      ]),
    },
    css: {
      pattern: build([
        ['com', /\/\*[\s\S]*?\*\//.source],
        ['str', `${DOUBLE_QUOTED}|${SINGLE_QUOTED}`],
        ['num', /#[0-9a-fA-F]{3,8}\b|\b\d[\w.%]*/.source],
        ['sel', /[.#][A-Za-z_-][\w-]*/.source],
        ['attr', /[a-z-]+(?=\s*:)/.source],
      ]),
    },
  };

  /** What each named part of a pattern is called in the result. */
  const KIND_OF_GROUP = { com: 'com', str: 'str', hdr: 'str', pre: 'kw', num: 'num', tag: 'kw', attr: 'type', sel: 'fn' };

  /** A plain word is a keyword, a function call, a type name, or just a name. */
  const classifyWord = (language, word, text, end) => {
    if (language.keywords.has(language.ignoreCase ? word.toLowerCase() : word)) return 'kw';
    if (/^\s*\(/.test(text.slice(end, end + 12))) return 'fn';
    if (!language.ignoreCase && /^[A-Z]/.test(word)) return 'type';
    return '';
  };

  /* ── Tokenize ────────────────────────────────────────────────────────── */

  const cache = new Map();

  const tokenize = (text, languageName) => {
    const language = LANGUAGES[languageName];
    if (!language) return null;

    const cacheKey = `${languageName}\n${text}`;
    if (cache.has(cacheKey)) return cache.get(cacheKey);

    const kinds = new Array(text.length).fill('');
    for (const match of text.matchAll(language.pattern)) {
      const start = match.index;
      const end = start + match[0].length;
      for (const [name, value] of Object.entries(match.groups)) {
        if (value === undefined) continue;
        const kind = name === 'word' ? classifyWord(language, value, text, end) : KIND_OF_GROUP[name];
        if (kind) kinds.fill(kind, start, end);
        break;
      }
    }

    cache.set(cacheKey, kinds);
    return kinds;
  };

  return { tokenize };
})();
