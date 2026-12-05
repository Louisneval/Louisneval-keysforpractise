/*
 ╔══════════════════════════════════════════════════════════════════╗
 ║  KEYS & CODE  ·  app.js                                          ║
 ║                                                                  ║
 ║  The trainer: state, keyboard input and rendering.               ║
 ║                                                                  ║
 ║  Author    LouisNeval                                            ║
 ║  Created   December 2026                                         ║
 ║  License   MIT                                                   ║
 ╚══════════════════════════════════════════════════════════════════╝
*/

/*
   Contents
   1  Helpers                       6  Input handling
   2  State and text                7  Results
   3  Storage and practice streak   8  Rendering
   4  Keyboard shortcuts            9  Events and start-up
   5  Lessons and sessions
*/

'use strict';

(() => {
  /* ══════════════════════════════════════════════════════════════════════
     1. Helpers
     ══════════════════════════════════════════════════════════════════════ */

  const DRILL_LENGTH = 12; // shortcuts per drill round
  const REVEAL_DELAY_MS = 4000; // hidden keycaps appear after this long
  const EXTRA_CHARS_ALLOWED = 3; // typing past the end of the target is capped

  const $ = (selector) => document.querySelector(selector);

  const HTML_ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (char) => HTML_ESCAPES[char]);

  const shuffle = (list) => {
    const copy = [...list];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };

  const formatTime = (totalSeconds) => {
    const seconds = Math.round(totalSeconds);
    return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
  };

  /* ══════════════════════════════════════════════════════════════════════
     2. State and text
     ══════════════════════════════════════════════════════════════════════ */

  const detectPlatform = () => (/Mac/i.test(navigator.platform || navigator.userAgent || '') ? 'mac' : 'win');

  const state = {
    mode: 'term', // which tab is open
    session: null, // the lesson being played
    showKeys: true, // show keycaps right away, or only after a pause
    lastLesson: {}, // last opened lesson per tab
    platform: detectPlatform(),
  };

  const isMac = () => state.platform === 'mac';

  const TEXT = {
    subtitle: 'Typing trainer for programmers: terminal, SQL, editor, code.',
    banner: 'You are typing non-Latin letters. Switch your keyboard layout to English.',
    coarse: 'You need a physical keyboard. This does not work on a phone or tablet.',
    footerWin:
      'Shortcuts come from Visual Studio for Windows. If the browser steals a shortcut, press Esc to skip the step. ' +
      'Terminal lessons write files with nano, which comes with Git Bash and WSL.',
    footerMac:
      'On Mac the shortcuts follow VS Code, because Visual Studio for Mac was retired. Alt is Option, Ctrl is Control. ' +
      'On a MacBook hold fn with F1-F12. If the browser steals a shortcut, press Esc to skip.',
    lessons: 'Your learning path',
    completed: 'completed',
    doneLabel: 'Completed',
    notStarted: 'Not started',
    time: 'Time',
    speed: 'Speed, WPM',
    rate: 'Shortcuts/min',
    accuracy: 'Accuracy',
    errors: 'Errors',
    restart: 'Restart',
    next: 'Next lesson',
    skip: 'Skip',
    showKeys: 'Show keys',
    or: 'or',
    streakNone: 'No streak yet',
    streakKeep: 'Practise today to keep your streak.',
    streakStart: 'Practise every day to build a streak.',
    nanoAsk: 'Save modified buffer?',
    clickToFocus: 'Click the window and start typing.',
    done: 'Lesson complete',
    nicelyDone: 'Nicely done',
    newBest: 'New personal best',
    nextUp: 'Next up',
    lowAccuracy: 'Accuracy is below 95%. Type cleanly first, speed will follow.',
    goodAccuracy: 'Accuracy is above 95%. You can speed up.',
    slowest: 'Slowest to find:',
    step: 'Step',
    of: 'of',
    shortcut: 'Shortcut',
    escSkips: 'Esc skips the shortcut.',
    output: 'Output',
    characters: 'characters',
    macNote: 'Mac: VS Code keymap is used.',
    howTerminal:
      'Type the commands like in a real terminal. Enter sends a line, Backspace deletes a character. ' +
      'Files are written with nano. Save with Ctrl+O or with Ctrl+X, both work.',
    howSql: 'Type whole queries, with the semicolon. Keywords are uppercase, so watch your Shift key.',
    howDrill:
      'Press the shortcut you are asked for. Layout does not matter. For two-part shortcuts, press the parts one after another.',
    howEditor: 'Type text and press shortcuts like in a real editor. Indentation after Enter is added for you.',
    howEmmet: 'Emmet is built into VS Code: type a short abbreviation, press Tab, get ready-made markup.',
    howCode: 'Type the whole snippet. Indentation is added for you: after Enter just type the line text.',
  };

  const MODES = [
    { id: 'term', label: 'Terminal' },
    { id: 'sql', label: 'SQL' },
    { id: 'vs', label: 'Visual Studio' },
    { id: 'code', label: 'Code' },
  ];

  /* ══════════════════════════════════════════════════════════════════════
     3. Storage (best results and preferences, kept in the browser)
     ══════════════════════════════════════════════════════════════════════ */

  const storage = {
    read(name, fallback) {
      try {
        return JSON.parse(localStorage.getItem(name)) ?? fallback;
      } catch {
        return fallback;
      }
    },
    write(name, value) {
      try {
        localStorage.setItem(name, JSON.stringify(value));
      } catch {
        /* Storage can be blocked. The trainer works fine without it. */
      }
    },
  };

  const bestResults = storage.read('kk-best', {});
  const savedPrefs = storage.read('kk-prefs', {});
  if (savedPrefs.platform) state.platform = savedPrefs.platform;

  /* ── Practice streak: days in a row with a finished lesson ───────────── */

  /** A calendar day in the player's own time zone, like "2026-12-04". */
  const dateKey = (date) =>
    `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

  const dayBefore = (key) => {
    const [year, month, day] = key.split('-').map(Number);
    return dateKey(new Date(year, month - 1, day - 1));
  };

  const streak = (() => {
    const saved = storage.read('kk-streak', {});
    const data = {
      last: typeof saved.last === 'string' ? saved.last : '', // the last day with a finished lesson
      count: Number.isInteger(saved.count) ? saved.count : 0, // days in a row up to that day
      best: Number.isInteger(saved.best) ? saved.best : 0,
    };
    return {
      data,
      /** The streak to show. It is still alive if the last lesson was yesterday. */
      current(today = dateKey(new Date())) {
        return data.last === today || data.last === dayBefore(today) ? data.count : 0;
      },
      practisedToday(today = dateKey(new Date())) {
        return data.last === today;
      },
      /** Call when a lesson is finished. Returns true when this was the first lesson of the day. */
      record(today = dateKey(new Date())) {
        if (data.last === today) return false;
        data.count = data.last === dayBefore(today) ? data.count + 1 : 1;
        data.best = Math.max(data.best, data.count);
        data.last = today;
        storage.write('kk-streak', data);
        return true;
      },
    };
  })();

  /* Terminal and editor lessons differ per system, so their records are kept per system. */
  const bestKey = (lesson) => (lesson.mode === 'term' || lesson.mode === 'vs' ? `${lesson.id}|${state.platform}` : lesson.id);

  /* ══════════════════════════════════════════════════════════════════════
     4. Keyboard shortcuts: parsing and matching
     ══════════════════════════════════════════════════════════════════════ */

  const KEY_CODES = {
    Tab: 'Tab', Enter: 'Enter', Space: 'Space', Esc: 'Escape',
    Up: 'ArrowUp', Down: 'ArrowDown', Left: 'ArrowLeft', Right: 'ArrowRight',
    Home: 'Home', End: 'End',
    '.': 'Period', ',': 'Comma', '-': 'Minus', '`': 'Backquote', '/': 'Slash',
  };

  const KEY_LABELS = { Up: '↑', Down: '↓', Left: '←', Right: '→' };
  const MAC_KEY_LABELS = {
    Cmd: '⌘ Cmd', Alt: '⌥ Option', Shift: '⇧ Shift', Ctrl: '⌃ Control', Enter: '↩ Return', Tab: '⇥ Tab',
  };

  const MODIFIER_CODE = /^(Control|Shift|Alt|Meta|OS|CapsLock|AltGraph)/;

  const keyLabel = (part) => (isMac() && MAC_KEY_LABELS[part]) || KEY_LABELS[part] || part;

  /**
   * "Ctrl+K Ctrl+C" becomes two combos. Each combo remembers its modifiers and the
   * physical key (event.code), so keyboard layout does not matter.
   */
  const parseShortcut = (spec, forMac) =>
    spec.split(' ').map((chord) => {
      const parts = chord.split('+');
      const combo = { ctrl: false, cmd: false, shift: false, alt: false, code: '', parts, forMac };
      for (const part of parts) {
        if (part === 'Ctrl') combo.ctrl = true;
        else if (part === 'Cmd') combo.cmd = true;
        else if (part === 'Shift') combo.shift = true;
        else if (part === 'Alt') combo.alt = true;
        else if (/^[A-Z]$/.test(part)) combo.code = `Key${part}`;
        else if (/^[0-9]$/.test(part)) combo.code = `Digit${part}`;
        else if (/^F\d+$/.test(part)) combo.code = part;
        else combo.code = KEY_CODES[part] ?? part;
      }
      return combo;
    });

  const matchesCombo = (event, combo) => {
    if (event.shiftKey !== combo.shift || event.altKey !== combo.alt || event.code !== combo.code) return false;
    // On Mac, Cmd and Control are different keys. On Windows, Ctrl (or Cmd) counts as Ctrl.
    if (combo.forMac) return event.metaKey === combo.cmd && event.ctrlKey === combo.ctrl;
    return (event.ctrlKey || event.metaKey) === combo.ctrl;
  };

  /* ══════════════════════════════════════════════════════════════════════
     5. Lessons and sessions
     ══════════════════════════════════════════════════════════════════════ */

  /** Which language the code of a lesson is written in, for syntax colours (see highlight.js). */
  const TERMINAL_FILE_LANGUAGE = { py: 'py', js: 'js', c: 'c', cpp: 'cpp', java: 'java', go: 'go', npm: 'js' };
  const EDITOR_FILE_LANGUAGE = { cs: 'cs', html: 'html', css: 'css' };

  const toCodeLesson = ({ id, title, tag, lines }) => ({
    id,
    mode: 'code',
    kind: 'code',
    title,
    tag,
    lang: id.replace(/^c-/, ''),
    output: SNIPPET_OUTPUTS[id],
    how: TEXT.howCode,
    items: [
      {
        kind: 'type',
        submit: false,
        hint: '',
        text: lines.map((line) => line.trimStart()).join('\n'),
        indents: lines.map((line) => line.length - line.trimStart().length),
      },
    ],
  });

  const LESSONS = [
    ...TERMINAL_LESSONS.map(({ id, title, tag, steps }) => ({
      id: `t-${id}`, mode: 'term', kind: 'term', title, tag, how: TEXT.howTerminal, items: steps, lang: TERMINAL_FILE_LANGUAGE[id],
    })),
    ...SQL_LESSONS.map(({ id, title, tag, steps }) => ({
      id: `q-${id}`, mode: 'sql', kind: 'sql', title, tag, how: TEXT.howSql, items: steps, lang: 'sql',
    })),
    { id: 'v-drill', mode: 'vs', kind: 'drill', title: 'Shortcut drill', tag: String(DRILL_LENGTH), how: TEXT.howDrill },
    ...EDITOR_LESSONS.map((lesson) => ({
      ...lesson,
      mode: 'vs',
      kind: 'vs',
      how: lesson.view ? TEXT.howEmmet : TEXT.howEditor,
      lang: EDITOR_FILE_LANGUAGE[lesson.file.split('.').pop()],
    })),
    ...CODE_SNIPPETS.map(toCodeLesson),
  ];

  /** Picks the Windows or Mac text and prepares shortcut combos. */
  const resolveItem = (raw) => {
    const mac = isMac();
    if (raw.kind === 'keys') {
      const keys = mac ? raw.mac : raw.win;
      return { ...raw, keys, combos: parseShortcut(keys, mac) };
    }
    if (raw.win !== undefined) {
      return { ...raw, text: mac ? raw.mac : raw.win, out: mac ? raw.macOut : raw.out };
    }
    return raw;
  };

  const buildDrillItems = () => {
    const seen = new Set();
    const unique = SHORTCUTS.filter((entry) => {
      const spec = isMac() ? entry.mac : entry.win;
      if (seen.has(spec)) return false;
      seen.add(spec);
      return true;
    });
    return shuffle(unique)
      .slice(0, DRILL_LENGTH)
      .map((entry) => resolveItem({ kind: 'keys', hint: entry.action, win: entry.win, mac: entry.mac }));
  };

  /** All the changing data of one playthrough of a lesson. */
  const createSession = (lesson) => ({
    lesson,
    items: lesson.kind === 'drill' ? buildDrillItems() : lesson.items.map(resolveItem),
    index: 0, // current step
    typed: '', // what was typed in the current step
    chord: 0, // how many parts of a shortcut are already pressed
    startedAt: null,
    endedAt: null,
    correct: 0,
    total: 0,
    errors: 0,
    typedOk: 0, // correct characters, used for WPM
    history: [], // finished terminal lines
    cwd: '', // current folder shown in the prompt
    files: {}, // files saved with nano
    nano: null, // the nano screen, while it is open
    nanoPhase: 'start', // where we are inside the nano save step
    base: lesson.base ?? '', // editor text, "|" marks the caret
    output: '',
    toast: '',
    breakpoints: [],
    currentLine: 0,
    panel: null, // extra panel under the editor (Locals, References...)
    flash: false,
    done: false,
    newBest: false, // true when this run beat the lesson's earlier best speed
    streakGrew: false, // true when finishing this lesson extended the streak today
    times: [], // time spent on each shortcut
    stepStart: 0,
    revealed: false,
    revealTimer: null,
  });

  /** Steps answered with the keyboard instead of typed text. */
  const isKeyStep = (item) => item?.kind === 'keys' || item?.kind === 'nano-save';

  const enterStep = (session) => {
    session.stepStart = Date.now();
    session.revealed = false;
    clearTimeout(session.revealTimer);
    const item = session.items[session.index];
    session.nanoPhase = 'start';
    if (isKeyStep(item) && !state.showKeys) {
      session.revealTimer = setTimeout(() => {
        if (state.session === session && !session.done) {
          session.revealed = true;
          renderStage();
        }
      }, REVEAL_DELAY_MS);
    }
  };

  const selectLesson = (id) => {
    const lesson = LESSONS.find((candidate) => candidate.id === id);
    if (!lesson) return;
    if (state.session) clearTimeout(state.session.revealTimer);
    state.mode = lesson.mode;
    state.lastLesson[lesson.mode] = id;
    state.session = createSession(lesson);
    enterStep(state.session);
    renderChrome();
    renderSidebar();
    renderStage();
  };

  /* ══════════════════════════════════════════════════════════════════════
     6. Input handling
     ══════════════════════════════════════════════════════════════════════ */

  const startClock = (session) => {
    if (!session.startedAt) session.startedAt = Date.now();
  };

  const promptOf = (session) => {
    if (session.lesson.kind === 'sql') return 'sql> ';
    return isMac() ? `~/dev${session.cwd} % ` : `C:\\dev${session.cwd}> `;
  };

  /** Inserts text at the "|" caret marker and keeps the indentation of that line. */
  const insertAtCaret = (base, text) => {
    const caret = base.indexOf('|');
    if (caret < 0) return base + text;
    const before = base.slice(0, caret);
    const after = base.slice(caret + 1);
    const indent = before.slice(before.lastIndexOf('\n') + 1).match(/^ */)[0];
    return `${before}${text.replace(/\n/g, `\n${indent}`)}|${after}`;
  };

  const advance = (session) => {
    session.index += 1;
    session.typed = '';
    session.chord = 0;
    if (session.index >= session.items.length) finish(session);
    else enterStep(session);
    renderStage();
  };

  const completeTyping = (session, item) => {
    const { kind } = session.lesson;
    if (item.nano) {
      session.nano.text += item.text;
      session.nano.saved = false;
    } else if (kind === 'term' || kind === 'sql') {
      const output = item.catFile ? (session.files[item.catFile] ?? '') : item.out;
      session.history.push({ prompt: promptOf(session), text: item.text, output });
      if (item.cd) session.cwd += (isMac() ? '/' : '\\') + item.cd;
      if (item.openNano) {
        session.nano = { file: item.openNano, text: '', asking: false, prompting: false, saved: true, message: '' };
      }
    } else if (kind === 'vs') {
      session.base = insertAtCaret(session.base, item.text);
    }
    advance(session);
  };

  /** What a shortcut does to the nano screen. */
  const applyNanoEffects = (session, item) => {
    const { nano } = session;
    if (!nano) return;
    if (item.nanoAsk) nano.asking = true;
    if (item.nanoPrompt) {
      nano.asking = false;
      nano.prompting = true;
    }
    if (item.nanoSave) {
      nano.prompting = false;
      nano.saved = true;
      session.files[nano.file] = nano.text;
      const lineCount = nano.text.split('\n').length;
      nano.message = `[ Wrote ${lineCount} ${lineCount === 1 ? 'line' : 'lines'} ]`;
    }
    if (item.nanoExit) session.nano = null;
  };

  /**
   * The nano save step as a small state machine. From `start` the player may
   * press Ctrl+O or Ctrl+X, and each path continues on its own:
   *   Ctrl+O -> name  -> saved -> done      (Ctrl+O, Enter, Ctrl+X)
   *   Ctrl+X -> ask   -> askName -> done    (Ctrl+X, Y, Enter)
   */
  const NANO_SAVE_FLOW = {
    start: [
      { keys: 'Ctrl+O', to: 'name', effects: { nanoPrompt: true } },
      { keys: 'Ctrl+X', to: 'ask', effects: { nanoAsk: true } },
    ],
    name: [{ keys: 'Enter', to: 'saved', effects: { nanoSave: true } }],
    saved: [{ keys: 'Ctrl+X', to: null, effects: { nanoExit: true } }],
    ask: [{ keys: 'Y', to: 'askName', effects: { nanoPrompt: true } }],
    askName: [{ keys: 'Enter', to: null, effects: { nanoSave: true, nanoExit: true } }],
  };

  const NANO_SAVE_HINTS = {
    start: 'Save the file: press Ctrl+O, or Ctrl+X to leave',
    name: 'Confirm the file name',
    saved: 'Exit nano',
    ask: 'Answer Yes to save the changes',
    askName: 'Confirm the file name and exit',
  };

  /** The text shown for the current step. The nano save step changes as it goes. */
  const hintOf = (session, item) => (item.kind === 'nano-save' ? NANO_SAVE_HINTS[session.nanoPhase] : item.hint);

  /** What a shortcut does on screen: editor text, highlights, panels, output. */
  const applyEffects = (session, item) => {
    if (item.set !== undefined) session.base = item.set;
    if (item.breakpoints !== undefined) session.breakpoints = item.breakpoints;
    if (item.currentLine !== undefined) session.currentLine = item.currentLine;
    if (item.panel !== undefined) session.panel = item.panel;
    session.toast = item.toast ?? '';
    if (item.out) session.output += (session.output ? '\n' : '') + item.out;
    applyNanoEffects(session, item);
  };

  const completeShortcut = (session, item, skipped) => {
    if (!skipped && item.kind === 'keys') session.times.push({ action: item.hint, seconds: (Date.now() - session.stepStart) / 1000 });
    // Skipping the nano save step still saves the file and closes nano.
    applyEffects(session, item.kind === 'nano-save' ? { nanoSave: true, nanoExit: true } : item);
    advance(session);
  };

  const addCharacter = (session, item, char) => {
    if (session.typed.length >= item.text.length + EXTRA_CHARS_ALLOWED) {
      session.flash = true;
      renderStage();
      return;
    }
    startClock(session);
    const isCorrect = item.text.startsWith(session.typed) && item.text[session.typed.length] === char;
    session.total += 1;
    if (isCorrect) {
      session.correct += 1;
      session.typedOk += 1;
    } else {
      session.errors += 1;
    }
    session.typed += char;
    if (!item.submit && session.typed === item.text) completeTyping(session, item);
    else renderStage();
  };

  const handleTypedKey = (event, session, item) => {
    const { key } = event;

    if (key === 'Backspace') {
      event.preventDefault();
      const deleteWord = event.ctrlKey || event.altKey;
      session.typed = deleteWord ? session.typed.replace(/\S*\s*$/, '') : session.typed.slice(0, -1);
      renderStage();
      return;
    }

    if (key === 'Enter') {
      event.preventDefault();
      if (!item.submit) {
        addCharacter(session, item, '\n');
        return;
      }
      // A terminal line is only accepted when it is exactly right.
      startClock(session);
      session.total += 1;
      if (session.typed === item.text) {
        session.correct += 1;
        session.typedOk += 1;
        completeTyping(session, item);
      } else {
        session.errors += 1;
        session.flash = true;
        renderStage();
      }
      return;
    }

    if (key.length === 1) {
      const isShortcut = (event.ctrlKey || event.metaKey) && !event.getModifierState('AltGraph');
      if (isShortcut) return; // leave browser shortcuts alone while typing
      event.preventDefault();
      if (/[\u0400-\u04FF]/.test(key)) {
        $('#banner').textContent = TEXT.banner;
        $('#banner').hidden = false;
        return;
      }
      $('#banner').hidden = true;
      addCharacter(session, item, key);
    }
  };

  const handleShortcutKey = (event, session, item) => {
    if (MODIFIER_CODE.test(event.code)) return; // pressing Ctrl alone is not an attempt
    event.preventDefault();
    if (event.code === 'Escape') {
      completeShortcut(session, item, true);
      return;
    }
    startClock(session);
    session.total += 1;
    if (matchesCombo(event, item.combos[session.chord])) {
      session.correct += 1;
      session.chord += 1;
      if (session.chord >= item.combos.length) completeShortcut(session, item, false);
      else renderStage();
    } else {
      session.errors += 1;
      session.flash = true;
      // A wrong key may still be the start of the shortcut.
      session.chord = matchesCombo(event, item.combos[0]) ? 1 : 0;
      renderStage();
    }
  };

  /** Keys for the nano save step: both Ctrl+O and Ctrl+X work, see NANO_SAVE_FLOW. */
  const handleNanoSaveKey = (event, session, item) => {
    if (MODIFIER_CODE.test(event.code)) return;
    event.preventDefault();
    if (event.code === 'Escape') {
      completeShortcut(session, item, true);
      return;
    }
    startClock(session);
    session.total += 1;
    const choice = NANO_SAVE_FLOW[session.nanoPhase].find(({ keys }) => matchesCombo(event, parseShortcut(keys, isMac())[0]));
    if (!choice) {
      session.errors += 1;
      session.flash = true;
      renderStage();
      return;
    }
    session.correct += 1;
    applyNanoEffects(session, choice.effects);
    if (choice.to) {
      session.nanoPhase = choice.to;
      renderStage();
    } else {
      advance(session);
    }
  };

  // Registered before the typing handler below, so Esc closes the open settings menu instead of skipping a step.
  window.addEventListener(
    'keydown',
    (event) => {
      if (!settings.isOpen() || ['Tab', 'Shift'].includes(event.key)) return;
      settings.set(false);
      if (event.key === 'Escape') {
        event.stopImmediatePropagation();
        settings.button().focus();
      }
    },
    true,
  );

  window.addEventListener(
    'keydown',
    (event) => {
      const session = state.session;
      if (!session || session.done || event.isComposing) return;
      const item = session.items[session.index];
      if (!item) return;
      if (item.kind === 'keys') handleShortcutKey(event, session, item);
      else if (item.kind === 'nano-save') handleNanoSaveKey(event, session, item);
      else handleTypedKey(event, session, item);
    },
    true,
  );

  /* ══════════════════════════════════════════════════════════════════════
     7. Results
     ══════════════════════════════════════════════════════════════════════ */

  const calculateStats = (session) => {
    const end = session.endedAt ?? Date.now();
    const seconds = session.startedAt ? (end - session.startedAt) / 1000 : 0;
    const minutes = seconds / 60;
    const isDrill = session.lesson.kind === 'drill';
    const units = isDrill ? session.times.length : session.typedOk / 5; // 5 characters = 1 word
    return {
      seconds,
      speed: minutes > 0.02 ? Math.round(units / minutes) : 0,
      accuracy: session.total ? Math.round((100 * session.correct) / session.total) : 100,
      errors: session.errors,
    };
  };

  const finish = (session) => {
    session.done = true;
    session.endedAt = Date.now();
    clearTimeout(session.revealTimer);
    if (session.startedAt) {
      const stats = calculateStats(session);
      const key = bestKey(session.lesson);
      const best = bestResults[key] ?? {};
      session.newBest = Boolean(best.speed) && stats.speed > best.speed; // beating an earlier result, not the first run
      if (!best.speed || stats.speed > best.speed) best.speed = stats.speed;
      if (!best.seconds || stats.seconds < best.seconds) best.seconds = stats.seconds;
      bestResults[key] = best;
      storage.write('kk-best', bestResults);
    }
    session.streakGrew = session.startedAt ? streak.record() : false; // skipping everything is not practice
    renderStreak();
    renderSidebar();
  };

  /* ══════════════════════════════════════════════════════════════════════
     8. Rendering
     ══════════════════════════════════════════════════════════════════════ */

  /* ── Skip intro flag ─────────────────────────────────────────────────── */

  /** The "Skip intro" checkbox in the header. intro.js reads the same saved flag. */
  const skipIntro = {
    isOn: () => storage.read('kk-skip-intro', false) === true,
    set: (value) => storage.write('kk-skip-intro', value),
  };

  /* ── Theme: light or dark ────────────────────────────────────────────── */

  /** Light or dark: the saved choice, otherwise whatever the system uses. */
  const theme = {
    current: () => {
      const saved = storage.read('kk-theme', null);
      if (saved === 'light' || saved === 'dark') return saved;
      return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    },
    apply: () => {
      document.documentElement.dataset.theme = theme.current();
    },
    set: (value) => {
      storage.write('kk-theme', value);
      theme.apply();
      const side = $('#side');
      const scrolled = side.scrollTop;
      renderSidebar();
      side.scrollTop = scrolled;
    },
  };

  /* ── Streak badge ────────────────────────────────────────────────────── */

  const FLAME_ICON =
    '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path fill="currentColor" d="M12 2c.9 3.4 5 5.4 5 10a5 5 0 0 1-10 0c0-2 1-3.6 2-4.6.2 1.6 1 2.6 2 2.6 0-3-1-5 1-8z"/></svg>';

  /** The streak badge in the header: lit when you have practised today, dim when it still needs today's lesson. */
  const renderStreak = () => {
    const days = streak.current();
    const badge = $('#streak');
    if (!badge) return;
    const label = days > 0 ? `${days}-day streak` : TEXT.streakNone;
    badge.innerHTML = `${FLAME_ICON}<span>${label}</span>`;
    badge.classList.toggle('idle', !streak.practisedToday());
    badge.title = `${days > 0 && !streak.practisedToday() ? TEXT.streakKeep : TEXT.streakStart} Best: ${streak.data.best} ${streak.data.best === 1 ? 'day' : 'days'}.`;
  };

  /* ── Page chrome ─────────────────────────────────────────────────────── */

  const renderChrome = () => {
    renderStreak();
    $('#skip-intro').checked = skipIntro.isOn();
    $('#show-keys').checked = state.showKeys;
    $('#sub').textContent = TEXT.subtitle;
    $('#coarse').textContent = TEXT.coarse;
    $('#foot').textContent = isMac() ? TEXT.footerMac : TEXT.footerWin;
    $('#seg-plat').innerHTML = [['win', 'Windows'], ['mac', 'Mac']]
      .map(([id, label]) => `<button type="button" data-platform="${id}" aria-pressed="${state.platform === id}">${label}</button>`)
      .join('');
    $('#tabs').innerHTML = MODES.map(
      ({ id, label }) => `<button type="button" role="tab" data-mode="${id}" aria-selected="${state.mode === id}">${label}</button>`,
    ).join('');
  };

  /* ── Language icons ──────────────────────────────────────────────────── */

  /** Which icon a lesson gets: its language, taken from the lesson id or the file name. */
  const iconKeyOf = ({ id, mode, file }) => {
    if (mode === 'term') return id.replace(/^t-/, '');
    if (mode === 'sql') return 'sql';
    if (mode === 'code') return id.replace(/^c-/, '');
    if (id === 'v-drill') return 'keys';
    const extension = file?.split('.').pop();
    return { cs: 'cs', html: 'html', css: 'css' }[extension] ?? 'keys';
  };

  /** An icon tile: the official logo when there is one, otherwise a coloured badge. */
  const renderIcon = (lesson) => {
    const key = iconKeyOf(lesson);
    const icon = LANGUAGE_ICONS[key] ?? LANGUAGE_ICONS.keys;
    const attributes = `data-icon="${key}" style="--ico-bg:${icon.color};--ico-ink:${icon.ink ?? '#fff'}" data-len="${icon.text.length}" data-text="${escapeHtml(icon.text)}" aria-hidden="true"`;
    if (icon.logo) return `<span class="ico has-logo" ${attributes}><img src="${LOGO_BASE}${icon.logo}" alt=""></span>`;
    return `<span class="ico" ${attributes}>${escapeHtml(icon.text)}</span>`;
  };

  /** If a logo cannot be loaded (offline, blocked), the tile falls back to its badge. */
  document.addEventListener(
    'error',
    ({ target }) => {
      const tile = target.matches?.('.ico img') ? target.parentElement : null;
      if (!tile) return;
      tile.classList.remove('has-logo');
      tile.textContent = tile.dataset.text;
    },
    true,
  );

  /* ── Sidebar: lesson list with progress ──────────────────────────────── */

  /** Which heading a lesson sits under in the list. */
  const groupOf = ({ id, mode }) => {
    if (mode === 'term') return ['git', 'pip', 'npm'].includes(id.replace(/^t-/, '')) ? 'Git and tools' : 'Languages';
    if (mode === 'vs') {
      if (id === 'v-drill') return 'Practice';
      return id.startsWith('e-') ? 'Emmet: HTML and CSS' : 'Code with shortcuts';
    }
    return TEXT.lessons;
  };

  const CHECK_ICON =
    '<svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" d="M3.5 8.5l3 3 6-7"/></svg>';

  /** A lesson counts as completed once it has been finished with at least one typed key (skipping everything records nothing). */
  const isCompleted = (lesson) => Boolean(bestResults[bestKey(lesson)]);

  const renderSidebar = () => {
    const current = state.session?.lesson.id;
    const note = state.mode === 'vs' && isMac() ? `<div class="platnote">${TEXT.macNote}</div>` : '';
    const lessons = LESSONS.filter((lesson) => lesson.mode === state.mode);
    const doneCount = lessons.filter(isCompleted).length;
    const percent = lessons.length ? Math.round((100 * doneCount) / lessons.length) : 0;
    const progress = `<div class="path">
        <div class="path-count"><b>${doneCount} / ${lessons.length}</b> ${TEXT.completed}</div>
        <div class="path-bar" role="progressbar" aria-valuemin="0" aria-valuemax="${lessons.length}" aria-valuenow="${doneCount}"><i style="width:${percent}%"></i></div>
      </div>`;
    const renderLesson = (lesson) => {
        const best = bestResults[bestKey(lesson)];
        const status = best
          ? `<small class="status done">${TEXT.doneLabel} · ${best.speed} WPM · ${formatTime(best.seconds)}</small>`
          : `<small class="status">${TEXT.notStarted}</small>`;
        const mark = best ? `<span class="check" aria-hidden="true">${CHECK_ICON}</span>` : '';
        return `<button type="button" class="lesson${best ? ' is-done' : ''}" data-lesson="${lesson.id}"${lesson.id === current ? ' aria-current="true"' : ''}>
          <span class="ico-wrap">${renderIcon(lesson)}${mark}</span><b>${escapeHtml(lesson.title)}</b><span class="tag">${escapeHtml(lesson.tag)}</span>${status}</button>`;
    };

    // Group headings only appear when a tab has more than one group.
    const groups = [];
    for (const lesson of lessons) {
      const name = groupOf(lesson);
      let group = groups.find((entry) => entry.name === name);
      if (!group) groups.push((group = { name, lessons: [] }));
      group.lessons.push(lesson);
    }
    const buttons = groups
      .map(({ name, lessons: members }) => {
        const heading = groups.length > 1 ? `<h3 class="group">${escapeHtml(name)}<span>${members.filter(isCompleted).length}/${members.length}</span></h3>` : '';
        return heading + members.map(renderLesson).join('');
      })
      .join('');
    const mode = theme.current();
    const themeSwitch = `<div class="theme-row"><span>Theme</span>
        <div class="seg" role="group" aria-label="Theme">
          <button type="button" data-theme-choice="light" aria-pressed="${mode === 'light'}">Light</button>
          <button type="button" data-theme-choice="dark" aria-pressed="${mode === 'dark'}">Dark</button>
        </div></div>`;
    $('#side').innerHTML = `<h2>${TEXT.lessons}</h2>${progress}${note}${buttons}${themeSwitch}`;
  };

  /* ── Typed text: green = right, red = wrong, amber block = next ──────── */

  /**
   * Draws the text to type. `language` (optional) switches on syntax colours:
   * typed characters take the colour of their token, mistakes stay red.
   */
  const renderTyped = (target, typed, indents, language) => {
    const kinds = language ? Highlight.tokenize(target, language) : null;
    const indentSpan = (line) => (indents?.[line] ? `<span class="ind" style="width:${indents[line]}ch"></span>` : '');
    let html = indentSpan(0);
    let line = 0;
    const length = Math.max(target.length, typed.length);

    for (let i = 0; i < length; i++) {
      const expected = target[i];
      const got = typed[i];
      let cls;
      let char;
      if (i < typed.length) {
        cls = expected === undefined || got !== expected ? 'bad' : 'ok';
        char = expected === undefined ? got : expected;
      } else {
        cls = i === typed.length ? 'pend cur' : 'pend';
        char = expected;
      }
      if (char === '\n') {
        html += `<span class="c ${cls} nl">↵</span><br>`;
        line += 1;
        html += indentSpan(line);
      } else {
        // Wrong characters stay red and the next character keeps its amber block.
        const coloured = kinds && cls !== 'bad' && cls !== 'pend cur';
        const token = coloured ? ` t-${kinds[i] || 'plain'}` : '';
        html += `<span class="c ${cls}${token}">${escapeHtml(char)}</span>`;
      }
    }
    if (typed.length >= target.length) html += '<span class="c cur"> </span>';
    return html;
  };

  /* ── Keycaps ─────────────────────────────────────────────────────────── */

  const renderKeycaps = (session, item) => {
    const visible = state.showKeys || session.revealed;
    const groups = item.combos.map((combo, index) => {
      const caps = visible
        ? combo.parts.map((part) => `<kbd>${escapeHtml(keyLabel(part))}</kbd>`).join('<b>+</b>')
        : '<kbd class="mask">?</kbd>';
      return `<span class="grp${index < session.chord ? ' done' : ''}">${caps}</span>`;
    });
    return `<div class="caps">${groups.join('<em>then</em>')}</div>`;
  };

  /* ── Stat tiles ──────────────────────────────────────────────────────── */

  /** Small line icons for the stat tiles (time, speed, accuracy, errors). */
  const STAT_PATHS = {
    time: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    speed: '<path d="M4 17a8 8 0 1 1 16 0"/><path d="M12 17l4-5"/><circle cx="12" cy="17" r="1"/>',
    accuracy: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    errors: '<path d="M12 4l9 16H3z"/><path d="M12 10v4"/><path d="M12 17.2v.1"/>',
  };
  const statTile = (className, kind, label, value) =>
    `<div class="${className}"><svg class="stat-ico" viewBox="0 0 24 24" width="26" height="26" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${STAT_PATHS[kind]}</svg><div><span class="lbl">${label}</span><b>${value}</b></div></div>`;

  const renderStats = (session) => {
    const stats = calculateStats(session);
    const isDrill = session.lesson.kind === 'drill';
    return `
      ${statTile('stat', 'time', TEXT.time, `${formatTime(stats.seconds)}`)}
      ${statTile('stat', 'speed', isDrill ? TEXT.rate : TEXT.speed, `${stats.speed}`)}
      ${statTile('stat', 'accuracy', TEXT.accuracy, `${stats.accuracy}%`)}
      ${statTile('stat', 'errors', TEXT.errors, `${stats.errors}`)}`;
  };

  const renderStepBar = (session, item) => `
    <div class="task">
      <span class="step">${TEXT.step} ${session.index + 1} ${TEXT.of} ${session.items.length}</span>
      <span class="hint">${escapeHtml(hintOf(session, item))}</span>
    </div>`;

  const shakeClass = (session) => (session.flash ? ' shake' : '');

  /* ── Terminal and SQL ────────────────────────────────────────────────── */

  const renderTerminal = (session) => {
    const item = session.items[session.index];
    if (session.nano) return renderNano(session, item);

    const isSql = session.lesson.kind === 'sql';
    let intro = 'Microsoft Windows [Version 10.0.22631.4460]';
    if (isSql) intro = 'SQLite version 3.45.1\nEnter ".help" for usage hints.';
    else if (isMac()) intro = 'Last login: Sat Nov 21 13:49:02 on ttys001';

    const finishedLines = session.history
      .map(({ prompt, text, output }) => {
        const result = output ? `<div class="outp">${escapeHtml(output)}</div>` : '';
        return `<span class="ln"><span class="pr">${escapeHtml(prompt)}</span>${escapeHtml(text)}</span>${result}`;
      })
      .join('');
    const currentLine = `<span class="ln"><span class="pr">${escapeHtml(promptOf(session))}</span>${renderTyped(item.text, session.typed, null, isSql ? 'sql' : undefined)}</span>`;

    let title = 'Command Prompt — keys-and-code';
    if (isSql) title = 'sqlite3 — shop.db';
    else if (isMac()) title = 'Terminal — keys-and-code';

    return `${renderStepBar(session, item)}${renderStepKeys(session, item)}
      <div class="term${shakeClass(session)}">
        <div class="bar"><i></i><i></i><i></i><span>${title}</span></div>
        <div class="body" id="tbody"><div class="dim">${escapeHtml(intro)}</div>\n${finishedLines}${currentLine}</div>
      </div>`;
  };

  /** Keycaps for a shortcut step inside a terminal lesson (Ctrl+O, Enter, Ctrl+X in nano). */
  const renderStepKeys = (session, item) => {
    if (item.kind === 'keys') return `<div class="panel keystep${shakeClass(session)}">${renderKeycaps(session, item)}</div>`;
    if (item.kind === 'nano-save') return `<div class="panel keystep${shakeClass(session)}">${renderNanoSaveKeys(session)}</div>`;
    return '';
  };

  /** Keycaps for the nano save step. Where two paths are possible, both are shown with "or". */
  const renderNanoSaveKeys = (session) => {
    const visible = state.showKeys || session.revealed;
    const options = NANO_SAVE_FLOW[session.nanoPhase].map(({ keys }) => {
      const caps = visible
        ? parseShortcut(keys, isMac())[0].parts.map((part) => `<kbd>${escapeHtml(keyLabel(part))}</kbd>`).join('<b>+</b>')
        : '<kbd class="mask">?</kbd>';
      return `<span class="grp">${caps}</span>`;
    });
    return `<div class="caps">${options.join(`<em>${TEXT.or}</em>`)}</div>`;
  };

  /* ── nano ────────────────────────────────────────────────────────────── */

  const NANO_SHORTCUTS = [
    ['^G', 'Help'], ['^O', 'Write Out'], ['^W', 'Where Is'], ['^K', 'Cut'], ['^T', 'Execute'], ['^C', 'Location'],
    ['^X', 'Exit'], ['^R', 'Read File'], ['^\\', 'Replace'], ['^U', 'Paste'], ['^J', 'Justify'], ['^/', 'Go To Line'],
  ];

  /** The three answers nano offers when you exit with unsaved changes. */
  const NANO_ASK_SHORTCUTS = [['Y', 'Yes'], ['N', 'No'], ['^C', 'Cancel']];

  const renderNano = (session, item) => {
    const { nano } = session;
    const body = item.kind === 'type' && item.nano
      ? `${escapeHtml(nano.text)}${renderTyped(item.text, session.typed, null, session.lesson.lang)}`
      : `${escapeHtml(nano.text)}<span class="c cur"> </span>`;
    let status = nano.message;
    if (nano.asking) status = TEXT.nanoAsk;
    else if (nano.prompting) status = `File Name to Write: ${nano.file}`;
    const modified = nano.saved ? '' : 'Modified';
    const legendItems = nano.asking ? NANO_ASK_SHORTCUTS : NANO_SHORTCUTS;
    const legend = legendItems.map(([keys, label]) => `<span><b>${escapeHtml(keys)}</b>${label}</span>`).join('');

    return `${renderStepBar(session, item)}${renderStepKeys(session, item)}
      <div class="nano${shakeClass(session)}">
        <div class="nano-top"><span>GNU nano 7.2</span><span>${escapeHtml(nano.file)}</span><span>${modified}</span></div>
        <div class="nano-text" id="tbody">${body}</div>
        <div class="nano-status">${escapeHtml(status)}</div>
        <div class="nano-keys">${legend}</div>
      </div>`;
  };

  /* ── Code snippets ───────────────────────────────────────────────────── */

  const renderCodeSnippet = (session) => {
    const item = session.items[0];
    const progress = `${Math.min(session.typed.length, item.text.length)} / ${item.text.length} ${TEXT.characters}`;
    return `<div class="term${shakeClass(session)}">
      <div class="bar"><i></i><i></i><i></i><span>${escapeHtml(session.lesson.tag)} · ${progress}</span></div>
      <div class="body" id="tbody">${renderTyped(item.text, session.typed, item.indents, session.lesson.lang)}</div>
    </div>`;
  };

  /* ── Editor (Visual Studio lessons) ──────────────────────────────────── */

  /** The editor: line numbers, breakpoints, the current line and the caret. */
  const renderEditor = (session, item) => {
    const { base } = session;
    const caret = base.indexOf('|');
    const before = caret < 0 ? base : base.slice(0, caret);
    const after = caret < 0 ? '' : base.slice(caret + 1);

    // Text that is being typed right now is shown in colour, right at the caret.
    let live = '';
    if (item.kind === 'type' && caret >= 0) {
      const indent = before.slice(before.lastIndexOf('\n') + 1).match(/^ */)[0];
      for (let i = 0; i < session.typed.length; i++) {
        const char = session.typed[i];
        live += char === '\n' ? `\n${indent}` : `<span class="${char === item.text[i] ? 'ok' : 'bad'}">${escapeHtml(char)}</span>`;
      }
    }

    const lines = `${escapeHtml(before)}${live}${caret >= 0 ? '<span class="caret"></span>' : ''}${escapeHtml(after)}`.split('\n');
    const gutter = lines
      .map((_, index) => {
        const number = index + 1;
        const dot = session.breakpoints.includes(number) ? '<i class="bp"></i>' : '';
        const arrow = session.currentLine === number ? '<i class="arrow">&#9654;</i>' : '';
        return `<span class="gl">${dot}${arrow}${number}</span>`;
      })
      .join('');
    const code = lines
      .map((line, index) => `<span class="cl${session.currentLine === index + 1 ? ' cur' : ''}">${line || ' '}</span>`)
      .join('');
    return `<div class="vs-ed"><div class="gut">${gutter}</div><div class="code">${code}</div></div>`;
  };

  /** Live preview for the Emmet lessons: the page, the styled boxes, or the loaded files. */
  const renderPreview = (session) => {
    const { lesson } = session;
    const source = session.base.replace('|', '');
    let content;

    if (lesson.view === 'html') {
      const bodyMatch = source.match(/<body>([\s\S]*?)<\/body>/);
      const body = (bodyMatch ? bodyMatch[1] : source).replace(/<script[\s\S]*?<\/script>|<link[^>]*>/gi, '');
      content = `<div class="pv">${body.trim() ? body : '<span class="empty">Empty page: nothing to show yet</span>'}</div>`;
    } else if (lesson.view === 'css') {
      content = `<style>
        .pv .box{width:70%;min-height:130px;outline:1px dashed #9aa3b5;font-family:system-ui,sans-serif}
        .pv .box span{background:#cfd8ff;padding:10px 14px;margin:4px;border-radius:6px;color:#16204a;font-weight:600}
        ${source.replace(/\.box/g, '.pv .box')}
      </style><div class="pv"><div class="box"><span>A</span><span>B</span><span>C</span></div></div>`;
    } else {
      const files = [
        ...[...source.matchAll(/<link[^>]*href="([^"]*)"[^>]*>/g)].map((match) => ['stylesheet', match[1]]),
        ...[...source.matchAll(/<script[^>]*src="([^"]*)"[^>]*>/g)].map((match) => ['script', match[1]]),
      ];
      const rows = files.map(([type, name]) => `<div class="res"><b>${type}</b> ${escapeHtml(name || '(no file name yet)')}</div>`);
      content = `<div class="pv">${rows.length ? rows.join('') : '<span class="empty">The page loads nothing extra yet</span>'}</div>`;
    }

    const title = lesson.view === 'head' ? 'Files the browser loads' : 'Result in the browser';
    return `<div class="vs-out"><div class="h">${title}</div>${content}</div>`;
  };

  const renderEditorLesson = (session) => {
    const { lesson } = session;
    const item = session.items[session.index];
    const task =
      item.kind === 'type'
        ? `${renderStepBar(session, item)}<div class="term mini${shakeClass(session)}"><div class="body">${renderTyped(item.text, session.typed, null, lesson.lang)}</div></div>`
        : `${renderStepBar(session, item)}<div class="panel keystep${shakeClass(session)}">${renderKeycaps(session, item)}</div>`;

    let panes = '';
    if (session.panel) {
      panes += `<div class="vs-out"><div class="h">${escapeHtml(session.panel.title)}</div><pre>${escapeHtml(session.panel.text)}</pre></div>`;
    }
    if (lesson.view) panes += renderPreview(session);
    else if (!lesson.noOutput) panes += `<div class="vs-out"><div class="h">${TEXT.output}</div><pre>${escapeHtml(session.output)}</pre></div>`;

    return `${task}<div class="vs">
      <div class="vs-bar"><span class="tab">${escapeHtml(lesson.file)}</span><span class="toast">${escapeHtml(session.toast)}</span></div>
      ${renderEditor(session, item)}${panes}</div>`;
  };

  /* ── Shortcut drill ──────────────────────────────────────────────────── */

  const renderDrill = (session) => {
    const item = session.items[session.index];
    const progress = Math.round((100 * session.index) / session.items.length);
    return `<div class="panel drill${shakeClass(session)}">
      <div class="prog"><i style="width:${progress}%"></i></div>
      <div class="dnote">${TEXT.shortcut} ${session.index + 1} ${TEXT.of} ${session.items.length}</div>
      <div class="ddesc">${escapeHtml(item.hint)}</div>
      ${renderKeycaps(session, item)}
      <div class="dnote">${TEXT.escSkips}</div>
    </div>`;
  };

  /* ── Results screen ──────────────────────────────────────────────────── */

  /** What the finished program prints (code lessons only). The text is written by hand, see SNIPPET_OUTPUTS. */
  const renderOutput = (lesson) => {
    const out = lesson.output;
    if (!out) return '';
    const prompt = isMac() ? '$ ' : '> ';
    const command = out.command ? `<span class="pr">${prompt}</span>${escapeHtml(out.command)}\n` : '';
    const body = out.preview ? `<div class="pv demo">${out.preview}</div>` : `${command}<div class="outp">${escapeHtml(out.text)}</div>`;
    const note = out.note ? `<div class="dnote">${escapeHtml(out.note)}</div>` : '';
    return `<div class="out">
      <div class="term mini"><div class="bar"><i></i><i></i><i></i><span>${escapeHtml(out.label ?? TEXT.output)}</span></div>
      <div class="body">${body}</div></div>${note}
    </div>`;
  };

  const renderResults = (session) => {
    const stats = calculateStats(session);
    const isDrill = session.lesson.kind === 'drill';
    let slowest = '';
    if (isDrill) {
      const rows = [...session.times]
        .sort((a, b) => b.seconds - a.seconds)
        .slice(0, 3)
        .map(({ action, seconds }) => `<li><b>${escapeHtml(action)}</b> · ${seconds.toFixed(1)} s</li>`)
        .join('');
      slowest = `<div><b>${TEXT.slowest}</b><ol class="slow">${rows}</ol></div>`;
    }
    const lessonsHere = LESSONS.filter((candidate) => candidate.mode === state.mode);
    const position = lessonsHere.findIndex((candidate) => candidate.id === session.lesson.id);
    const upNext = lessonsHere[(position + 1) % lessonsHere.length];
    const clean = stats.accuracy >= 95;
    const nextCard =
      upNext && upNext.id !== session.lesson.id
        ? `<button type="button" class="next-up" data-action="next">
            ${renderIcon(upNext)}<span><small>${TEXT.nextUp}</small><b>${escapeHtml(upNext.title)}</b></span><span class="arrow" aria-hidden="true">→</span>
          </button>`
        : '';
    return `<div class="panel result">
      <div class="res-head">
        <span class="res-check" aria-hidden="true">${CHECK_ICON}</span>
        <div><h3>${clean ? TEXT.nicelyDone : TEXT.done}</h3><p>${escapeHtml(session.lesson.title)}</p></div>
      </div>
      <div class="hero">
        <b>${stats.speed}</b><span>${isDrill ? TEXT.rate : 'WPM'}</span>
        ${session.newBest ? `<em class="badge-best">${TEXT.newBest}</em>` : ''}
      </div>
      <div class="tiles">
        ${statTile('tile', 'time', TEXT.time, `${formatTime(stats.seconds)}`)}
        ${statTile('tile', 'accuracy', TEXT.accuracy, `${stats.accuracy}%`)}
        ${statTile('tile', 'errors', TEXT.errors, `${stats.errors}`)}
      </div>
      <div class="dnote">${clean ? TEXT.goodAccuracy : TEXT.lowAccuracy}</div>
      ${renderOutput(session.lesson)}
      ${session.streakGrew ? `<div class="streak-note">${FLAME_ICON}<span>${streak.current()}-day streak. Come back tomorrow to keep it going.</span></div>` : ''}
      ${slowest}
      ${nextCard}
      <div class="actions">
        <button type="button" class="btn main" data-action="next">${TEXT.next}</button>
        <button type="button" class="btn" data-action="restart">${TEXT.restart}</button>
      </div>
    </div>`;
  };

  /* ── The main area ───────────────────────────────────────────────────── */

  const renderBody = (session) => {
    if (session.done) return renderResults(session);
    switch (session.lesson.kind) {
      case 'term':
      case 'sql':
        return renderTerminal(session);
      case 'code':
        return renderCodeSnippet(session);
      case 'vs':
        return renderEditorLesson(session);
      default:
        return renderDrill(session);
    }
  };

  const renderStage = () => {
    const session = state.session;
    if (!session) return;
    const { lesson } = session;
    const item = session.items[session.index];

    const skipButton = !session.done && isKeyStep(item) ? `<button type="button" data-action="skip">${TEXT.skip}</button>` : '';
    const focusNote = !session.startedAt && !session.done ? `<div class="focus-note">${TEXT.clickToFocus}</div>` : '';

    $('#stage').innerHTML = `
      <div class="head">
        <div><h2>${renderIcon(lesson)}${escapeHtml(lesson.title)}</h2><p>${escapeHtml(lesson.how)}</p></div>
        <div class="ctl">${skipButton}<button type="button" data-action="restart">${TEXT.restart}</button></div>
      </div>
      ${session.done ? '' : `<div class="stats" id="stats">${renderStats(session)}</div>`}
      ${focusNote}${renderBody(session)}`;

    const scrollArea = $('#tbody');
    if (scrollArea) scrollArea.scrollTop = scrollArea.scrollHeight;
    session.flash = false;
  };

  /* ══════════════════════════════════════════════════════════════════════
     9. Events and start-up
     ══════════════════════════════════════════════════════════════════════ */

  document.addEventListener('click', (event) => {
    // Links inside the HTML preview are only for show.
    if (event.target.closest('.pv')) {
      event.preventDefault();
      return;
    }
    const button = event.target.closest('button');
    if (!button) return;
    const { mode, lesson, platform, action, themeChoice } = button.dataset;

    if (themeChoice) {
      theme.set(themeChoice);
    } else if (mode) {
      selectLesson(state.lastLesson[mode] ?? LESSONS.find((candidate) => candidate.mode === mode).id);
    } else if (lesson) {
      selectLesson(lesson);
    } else if (platform) {
      state.platform = platform;
      storage.write('kk-prefs', { platform });
      selectLesson(state.session.lesson.id); // restart: commands and shortcuts differ per system
    } else if (action === 'restart') {
      selectLesson(state.session.lesson.id);
    } else if (action === 'next') {
      const sameMode = LESSONS.filter((candidate) => candidate.mode === state.mode);
      const position = sameMode.findIndex((candidate) => candidate.id === state.session.lesson.id);
      selectLesson(sameMode[(position + 1) % sameMode.length].id);
    } else if (action === 'skip') {
      const { session } = state;
      const item = session.items[session.index];
      if (isKeyStep(item)) completeShortcut(session, item, true);
    }
    document.activeElement?.blur?.(); // keep Space and Enter from clicking the button again
  });

  document.addEventListener('change', (event) => {
    if (event.target.id === 'skip-intro') {
      skipIntro.set(event.target.checked);
      return;
    }
    if (event.target.id !== 'show-keys') return;
    state.showKeys = event.target.checked;
    const { session } = state;
    if (session && !session.done && isKeyStep(session.items[session.index])) enterStep(session); // restart the reveal timer
    renderStage();
  });

  /* ── Settings menu (gear button in the header) ───────────────────────── */

  const settings = {
    button: () => $('#settings-btn'),
    menu: () => $('#settings-menu'),
    isOpen: () => !$('#settings-menu').hidden,
    set(open) {
      this.menu().hidden = !open;
      this.button().setAttribute('aria-expanded', String(open));
    },
  };

  document.addEventListener('click', (event) => {
    if (event.target.closest('#settings-btn')) settings.set(!settings.isOpen());
    else if (settings.isOpen() && !event.target.closest('#settings-menu')) settings.set(false);
  });

  // The clock in the stats row keeps running between key presses.
  setInterval(() => {
    const session = state.session;
    const stats = $('#stats');
    if (session && stats && session.startedAt && !session.done) stats.innerHTML = renderStats(session);
  }, 500);

  theme.apply();
  // With no saved choice the theme follows the system, also while the page is open.
  window.matchMedia?.('(prefers-color-scheme: dark)').addEventListener?.('change', () => {
    if (storage.read('kk-theme', null)) return;
    theme.apply();
    renderSidebar();
  });

  selectLesson('t-py');
})();
