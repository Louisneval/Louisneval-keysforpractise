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
    - A lesson belongs to a `category` (see LEARN_CATEGORIES).
    - A lesson is a list of steps. Each step has a `type`:
        text      a heading, paragraphs (`body`) and bullet points (`list`)
        code      a dark block with a `label` and the `text` to show
        compare   `bad` and `good` examples side by side
        quiz      a question with `options`; exactly one is `correct`
        github    a commit as GitHub shows it: `subject`, `body`, `hash`
        try       the learner types a command in a mock terminal, `check` judges it
        rename    the learner types a name into a line of code: `before`, `after`, `check`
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
  return { ok: true, message: 'Nice. Short subject, and the body says why.', subject };
};

const BAD_NAMES = ['x', 'y', 'n', 'd', 'a', 'b', 'tmp', 'temp', 'data', 'value', 'val', 'item', 'num', 'number', 'count', 'foo', 'bar', 'thing', 'stuff'];

/** Judges the name typed for "the number of active users". Returns { ok, message, name }. */
const checkName = (input) => {
  const name = input.trim();
  const lower = name.toLowerCase();
  if (!name) return { ok: false, message: 'Type a name first.' };
  if (!/^[A-Za-z_$][\w$]*$/.test(name)) return { ok: false, message: 'A name has no spaces and does not start with a digit. Try camelCase: activeUsers.' };
  if (BAD_NAMES.includes(lower)) return { ok: false, message: `"${name}" does not say what it holds. What is this number counting?` };
  if (!lower.includes('active') || !lower.includes('user')) {
    return { ok: false, message: 'This line counts the active users. Put that in the name.' };
  }
  const saysNumber = /count|total|num|amount/.test(lower);
  return {
    ok: true,
    name,
    message: saysNumber
      ? `Good. "${name}" says what it holds and that it is a number.`
      : `Good. "${name}" says what it holds. Ending it with Count would also show that it is a number.`,
  };
};

/* ══════════════════════════════════════════════════════════════════════
   2. Categories
   ══════════════════════════════════════════════════════════════════════ */

const LEARN_CATEGORIES = [
  { id: 'clean', title: 'Clean coding', summary: 'Code that other people can read.' },
  { id: 'git', title: 'Git habits', summary: 'A history you will be happy to read later.' },
  { id: 'reading', title: 'Reading and fixing code', summary: 'What to do when something does not work.' },
];

/* ══════════════════════════════════════════════════════════════════════
   3. Lessons
   A lesson with `soon: true` is only an announcement: it has no steps yet.
   ══════════════════════════════════════════════════════════════════════
   ══════════════════════════════════════════════════════════════════════ */

const LEARN_LESSONS = [
  {
    id: 'commit',
    category: 'git',
    title: 'Write a clean commit',
    summary: 'A good subject line, and why you sometimes use `-m` more than once.',
    minutes: 5,
    steps: [
      {
        type: 'text',
        heading: 'Why it matters',
        body: [
          'A commit message is a note for whoever reads the history later. Usually that is you, in six months, with no memory of what you did.',
          'The command `git log --oneline` shows only the subject lines. Here is what a bad history looks like:',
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
        body: ['The first line is the one everybody sees, so spend a minute on it.'],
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
          { text: 'fix: stop the timer when a lesson ends', correct: true, why: 'Short, has a prefix, and you know what it does without opening the diff.' },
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
        body: ['On GitHub the subject becomes the title. The body is hidden behind the small dots button in the list, and shows in full when you open the commit:'],
      },
      {
        type: 'github',
        subject: 'fix: stop the timer when a lesson ends',
        body: ['The clock kept running on the results screen, so the speed was wrong.', 'Closes #12'],
        hash: '5b8c2f0',
      },
      {
        type: 'text',
        heading: 'One, two or three?',
        list: [
          '**One `-m`**: a small, obvious change where the subject says it all, like `docs: fix a typo in the README`.',
          '**Two `-m`**: a subject and the reason. The diff already shows *what* changed, so the body explains *why*.',
          '**Three `-m`**: a subject, the reason, and a footer such as `Closes #12`, which links the commit to an issue.',
        ],
      },
      {
        type: 'text',
        body: ["Don't write a body just because you can. If the subject already says it all, stop there."],
      },
      {
        type: 'quiz',
        question: 'When is a second -m worth it?',
        options: [
          { text: 'On every single commit.', why: "A typo fix doesn't need an explanation." },
          { text: 'When the subject cannot explain why the change was needed.', correct: true, why: 'Yes: the subject says what, the body says why.' },
          { text: 'Never. One line is enough for every change.', why: "Some changes need a reason. You'll be glad you wrote it." },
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
        text: "Short subject with a prefix. Add a body when the reason isn't obvious.",
      },
    ],
  },
  {
    id: 'names',
    category: 'clean',
    title: 'Name things clearly',
    summary: 'Names that explain themselves, so you need fewer comments.',
    minutes: 5,
    steps: [
      {
        type: 'text',
        heading: 'Why it matters',
        body: [
          'You read names all day. A good name answers "what is this?" before you scroll up to find out.',
          'Here is code that runs fine and is still hard to read:',
        ],
      },
      {
        type: 'code',
        label: 'before.js',
        text: 'const d = 7;\nconst x = users.filter((u) => u.a);\n\nfunction calc(a, b) {\n  return a * b;\n}',
      },
      {
        type: 'text',
        body: ['What is `d`? What is `u.a`? What does `calc` calculate? You have to guess, or read the whole file.'],
      },
      {
        type: 'text',
        heading: 'A few habits',
        list: [
          'Say **what it holds**: `activeUsers`, not `x` or `data`.',
          'Put the **unit** in: `timeoutSeconds`, `priceCents`.',
          'True or false values read like a question: `isActive`, `hasAccess`, `canEdit`.',
          'Functions are actions: `calculateArea`, `sendWelcomeEmail`.',
          'One word for one idea. Pick `get` or `fetch` or `load` and stick to it.',
          'A longer name is fine if it is clearer. Short names are for tiny scopes, like `i` in a three-line loop.',
        ],
      },
      {
        type: 'compare',
        bad: ['d', 'list2', 'flag', 'doStuff()', 'tmp'],
        good: ['daysInWeek', 'activeUsers', 'isLoggedIn', 'sendWelcomeEmail()', 'selectedItem'],
      },
      {
        type: 'text',
        body: ['Same code as before, with names that explain it:'],
      },
      {
        type: 'code',
        label: 'after.js',
        text:
          'const daysInWeek = 7;\nconst activeUsers = users.filter((user) => user.isActive);\n\n' +
          'function calculateArea(width, height) {\n  return width * height;\n}',
      },
      {
        type: 'quiz',
        question: 'A true or false value says whether the user may edit a page. Best name?',
        options: [
          { text: 'edit', why: 'That sounds like an action, not a yes or no.' },
          { text: 'canEdit', correct: true, why: 'It reads like a question, and the answer is true or false.' },
          { text: 'flag', why: 'Every boolean is a flag. This tells you nothing.' },
        ],
      },
      {
        type: 'quiz',
        question: 'A variable holds a price in cents. Best name?',
        options: [
          { text: 'price', why: 'Cents or dollars? The next person has to find out.' },
          { text: 'priceCents', correct: true, why: 'The unit is in the name, so nobody has to guess.' },
          { text: 'p', why: 'One letter is fine for `i` in a tiny loop, not for a price.' },
        ],
      },
      {
        type: 'text',
        heading: 'Follow the language',
        list: [
          'JavaScript and Java: `camelCase` for variables and functions, `PascalCase` for classes.',
          'Python and Rust: `snake_case`, like `active_users`.',
          'Constants are often `UPPER_SNAKE_CASE`, like `MAX_RETRIES`.',
        ],
        body: ['Use what the language community uses. Your code then looks familiar to everyone else.'],
      },
      {
        type: 'rename',
        heading: 'Try it',
        prompt: 'This line counts the active users. Type a good name in the gap and press Enter.',
        before: 'const ',
        after: ' = users.filter((user) => user.isActive).length;',
        placeholder: 'name',
        check: checkName,
      },
      {
        type: 'remember',
        text: 'Name it for the reader. If a name needs a comment to explain it, change the name.',
      },
    ],
  },
  {
    id: 'functions',
    category: 'clean',
    title: 'Keep functions small',
    summary: 'One function, one job.',
    minutes: 5,
    steps: [
      {
        type: 'text',
        heading: 'Why it matters',
        body: [
          'A function is a tiny machine with a name. If it does five things, the name can only describe one of them, and the reader has to read all the lines to find out the rest.',
          'Here is a function that does a lot:',
        ],
      },
      {
        type: 'code',
        label: 'before.js',
        text:
          'function handleOrder(order) {\n' +
          '  if (!order.items.length) throw new Error("Empty order");\n' +
          '  let total = 0;\n' +
          '  for (const item of order.items) total += item.priceCents * item.amount;\n' +
          '  if (order.coupon === "SAVE10") total = total * 0.9;\n' +
          '  database.save({ ...order, total });\n' +
          '  sendEmail(order.email, "Thanks for your order!");\n' +
          '}',
      },
      {
        type: 'text',
        body: ['It checks the order, adds up the price, applies a coupon, saves to the database and sends an email. That is five jobs under the name `handleOrder`.'],
      },
      {
        type: 'text',
        heading: 'A few habits',
        list: [
          'One function, **one job**. If you need the word "and" to describe it, split it.',
          'Name the job. If you cannot find a clear name, the function probably does too much.',
          'Short is good, but the real test is: can you understand it **without scrolling**?',
          'Few arguments. Three or more is a sign that something wants to be an object.',
          'Pull out a piece when you want to put a comment above it. The comment becomes the name.',
        ],
      },
      {
        type: 'text',
        body: ['The same code, split by job. The main function now reads like a short story:'],
      },
      {
        type: 'code',
        label: 'after.js',
        text:
          'function placeOrder(order) {\n' +
          '  checkNotEmpty(order);\n' +
          '  const total = priceWithCoupon(order);\n' +
          '  database.save({ ...order, total });\n' +
          '  sendThankYouEmail(order.email);\n' +
          '}\n\n' +
          'function checkNotEmpty(order) {\n' +
          '  if (!order.items.length) throw new Error("Empty order");\n' +
          '}\n\n' +
          'function priceWithCoupon(order) {\n' +
          '  const total = order.items.reduce((sum, item) => sum + item.priceCents * item.amount, 0);\n' +
          '  return order.coupon === "SAVE10" ? total * 0.9 : total;\n' +
          '}',
      },
      {
        type: 'text',
        body: ['You can read `placeOrder` in five seconds. If the coupon rule changes, you know exactly where to go, and you do not touch the code that saves or sends.'],
      },
      {
        type: 'compare',
        bad: ['handleOrder()', 'processData()', 'doEverything()', 'saveAndSendEmail()'],
        good: ['placeOrder()', 'priceWithCoupon()', 'checkNotEmpty()', 'sendThankYouEmail()'],
      },
      {
        type: 'quiz',
        question: 'A function is called `saveUserAndSendEmail`. What is the best fix?',
        options: [
          { text: 'Keep it, the name is honest.', why: 'The name is honest, but it tells you the function has two jobs.' },
          { text: 'Split it into `saveUser` and `sendEmail`.', correct: true, why: 'Each one has one job and a clear name. You can also use them separately.' },
          { text: 'Rename it to `handleUser`.', why: 'A vaguer name hides the two jobs, it does not remove them.' },
        ],
      },
      {
        type: 'quiz',
        question: 'You wrote a comment "// calculate the total price" above ten lines inside a long function. What helps most?',
        options: [
          { text: 'Make the comment bigger.', why: 'A bigger comment is still more text to read.' },
          { text: 'Move those lines into `calculateTotalPrice()`.', correct: true, why: 'The comment turns into the name, and the long function gets shorter.' },
          { text: 'Delete the comment and keep the lines.', why: 'The reader now has ten lines to decode with no hint.' },
        ],
      },
      {
        type: 'text',
        heading: 'Do not overdo it',
        body: [
          'Small does not mean tiny. A function with one obvious line that is used once may be clearer inline. Split when it makes the reading easier, not to hit a number of lines.',
        ],
      },
      {
        type: 'remember',
        text: 'One function, one job. If you need "and" to describe it, or a comment to explain a block, split it and give the piece a name.',
      },
    ],
  },
  /* ── Coming soon ─────────────────────────────────────────────────────── */
  { id: 'comments', category: 'clean', soon: true, title: 'Comments: when and when not', summary: 'Say why, not what.' },
  { id: 'repeat', category: 'clean', soon: true, title: "Don't repeat yourself", summary: 'And when a little copying is fine.' },
  { id: 'errors', category: 'clean', soon: true, title: 'Error messages that help', summary: 'Tell the reader what went wrong and what to do.' },
  { id: 'readme', category: 'clean', soon: true, title: 'A good README', summary: 'So a newcomer can start in a minute.' },
  { id: 'small-commits', category: 'git', soon: true, title: 'Small commits', summary: 'When to split one change into two.' },
  { id: 'branches', category: 'git', soon: true, title: 'Branches and pull requests', summary: 'Names, size, and a description people read.' },
  { id: 'gitignore', category: 'git', soon: true, title: 'What not to commit', summary: '.gitignore, secrets and big files.' },
  { id: 'revert-reset', category: 'git', soon: true, title: 'Undo safely', summary: '`revert` or `reset`, and when each is right.' },
  { id: 'errors-read', category: 'reading', soon: true, title: 'Read an error message', summary: 'The answer is usually in the first lines.' },
  { id: 'debugging', category: 'reading', soon: true, title: 'Debug step by step', summary: 'Guess, test, repeat, without panic.' },
  { id: 'ask', category: 'reading', soon: true, title: 'Ask a good question', summary: 'A small example gets you an answer faster.' },
];
