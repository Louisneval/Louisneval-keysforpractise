/*
 ╔══════════════════════════════════════════════════════════════════╗
 ║  KEYS & CODE  ·  learn-lessons.js                                ║
 ║                                                                  ║
 ║  The content of the Learn page. Data only, no page logic.        ║
 ║                                                                  ║
 ║  Author    LouisNeval                                            ║
 ║  Created   December 2026                                         ║
 ║  License   MIT                                                   ║
 ╚══════════════════════════════════════════════════════════════════╝
*/

/*
   How a lesson is written
    - A lesson is a list of steps. Each step has a `type`:
        text      a heading, paragraphs (`body`) and bullet points (`list`)
        code      a dark block with a `label` and the `text` to show
        compare   `bad` and `good` examples side by side
        quiz      a question with `options`; exactly one is `correct`
        try       the learner types something, `check` judges it
        remember  the mascot sums the lesson up
    - In any text, `backticks` make code and **double stars** make bold.
*/

'use strict';

/* ══════════════════════════════════════════════════════════════════════
   1. Checks for the "try it" steps
   ══════════════════════════════════════════════════════════════════════ */

const SUBJECT_LIMIT = 50;

/** The texts after every -m in a git commit command: -m "one" -m 'two'. */
const messagesOf = (command) =>
  [...command.matchAll(/-m\s+(?:"([^"]*)"|'([^']*)')/g)].map(([, double, single]) => (double ?? single).trim());

/** Judges a commit command that should have a subject and a body. Returns { ok, message }. */
const checkCommit = (command) => {
  const text = command.trim();
  if (!/^git\s+commit\b/.test(text)) return { ok: false, message: 'Start with git commit.' };

  const [subject, body] = messagesOf(text);
  if (subject === undefined) return { ok: false, message: 'Add the subject: -m "your subject".' };
  if (!subject) return { ok: false, message: 'The subject is empty.' };
  if (subject.length > SUBJECT_LIMIT) {
    return { ok: false, message: `The subject has ${subject.length} characters. Keep it to ${SUBJECT_LIMIT} or fewer.` };
  }
  if (subject.endsWith('.')) return { ok: false, message: 'No full stop at the end of the subject.' };
  if (body === undefined) return { ok: false, message: 'Add a second -m with the reason for the change.' };
  if (!body) return { ok: false, message: 'The second -m is empty. Say why you made the change.' };
  return { ok: true, message: 'Clean. The subject is short, and the body says why.' };
};

/* ══════════════════════════════════════════════════════════════════════
   2. Lessons
   ══════════════════════════════════════════════════════════════════════ */

const LEARN_LESSONS = [
  {
    id: 'commit',
    title: 'Write a clean commit',
    summary: 'A good subject line, and why you sometimes use `-m` more than once.',
    minutes: 5,
    steps: [
      {
        type: 'text',
        heading: 'Why it matters',
        body: [
          'A commit message is a note to the next person who reads the history. Very often that person is you, six months later, with no idea what happened.',
          'The command `git log --oneline` shows only the subject lines. Good ones tell a story. Bad ones look like this:',
        ],
      },
      {
        type: 'code',
        label: 'git log --oneline',
        text: 'a41c9e2 update\n7be03d1 fixed stuff\nc19f4a8 final\n2d8e7b6 final 2',
      },
      {
        type: 'text',
        heading: 'The subject line',
        body: ['The first line is the one everybody sees, so make it count.'],
        list: [
          'Keep it short: about **50 characters**.',
          'Start with a prefix: `feat:`, `fix:`, `docs:`, `style:`, `refactor:`, `test:` or `chore:`.',
          'Write it like an order: "add", "fix", "remove". Not "added" or "fixing".',
          'No full stop at the end.',
          'The test: it should finish the sentence "If I apply this commit, it will ...".',
        ],
      },
      {
        type: 'compare',
        bad: ['update', 'fixed stuff', 'changes', 'final final 2'],
        good: [
          'feat: add the Learn page',
          'fix: stop the timer on the results screen',
          'docs: explain how to run the tests',
          'refactor: split the nano code into small functions',
        ],
      },
      {
        type: 'quiz',
        question: 'Which subject line is the best?',
        options: [
          { text: 'fixed bug', why: 'Which bug? Nobody can tell from the history.' },
          { text: 'fix: stop the timer when a lesson ends', correct: true, why: 'Short, starts with a prefix, written as an order, and says exactly what changes.' },
          { text: 'Fixed the timer bug that made the speed wrong when you finish a lesson.', why: 'Too long, in the past tense, and it ends with a full stop. The details belong in the body.' },
        ],
      },
      {
        type: 'text',
        heading: 'Why more than one -m?',
        body: [
          'Every `-m` adds a new paragraph to the message, with an empty line between them.',
          'The first `-m` is the **subject**. The next ones are the **body**, where you explain why you made the change. One command can carry all of them:',
        ],
      },
      {
        type: 'code',
        label: 'terminal',
        text: 'git commit -m "fix: stop the timer when a lesson ends" -m "The clock kept running on the results screen, so the speed was wrong." -m "Closes #12"',
      },
      {
        type: 'text',
        body: ['Git saves it as one message. This is what `git log` shows:'],
      },
      {
        type: 'code',
        label: 'git log',
        text:
          'commit 5b8c2f0a91d4\nAuthor: You <you@example.com>\n\n' +
          '    fix: stop the timer when a lesson ends\n\n' +
          '    The clock kept running on the results screen, so the speed was wrong.\n\n' +
          '    Closes #12',
      },
      {
        type: 'text',
        heading: 'One, two or three?',
        list: [
          '**One `-m`**: a small, obvious change where the subject says it all, like `docs: fix a typo in the README`.',
          '**Two `-m`**: a subject and the reason. The diff already shows *what* changed, so the body explains *why*.',
          '**Three `-m`**: a subject, the reason, and a footer such as `Closes #12`, which links the commit to an issue.',
        ],
        body: ['Do not add a body just to fill space. An empty ritual makes the history noisy, not better.'],
      },
      {
        type: 'quiz',
        question: 'When is a second -m worth it?',
        options: [
          { text: 'On every single commit.', why: 'A typo fix does not need an explanation. Extra text is noise.' },
          { text: 'When the subject cannot explain why the change was needed.', correct: true, why: 'Yes: the subject says what, the body says why.' },
          { text: 'Never. One line is enough for every change.', why: 'Some changes need a reason, and in a year you will want it.' },
        ],
      },
      {
        type: 'try',
        heading: 'Try it',
        prompt: 'Write a commit with a subject (50 characters or fewer) and a body that says why. Use two `-m`.',
        placeholder: 'git commit -m "docs: add install steps" -m "New users did not know how to start."',
        check: checkCommit,
      },
      {
        type: 'remember',
        text: 'Short subject, a prefix, written as an order. Add a body when the reason is not obvious.',
      },
    ],
  },
];
