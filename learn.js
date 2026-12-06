/*
 ╔══════════════════════════════════════════════════════════════════╗
 ║  KEYS & CODE  ·  learn.js                                        ║
 ║                                                                  ║
 ║  The Learn page: the lesson list and the lesson reader.          ║
 ║  The content lives in learn-lessons.js.                          ║
 ║                                                                  ║
 ║  Author    LouisNeval                                            ║
 ║  Created   December 2026                                         ║
 ║  License   MIT                                                   ║
 ╚══════════════════════════════════════════════════════════════════╝
*/

'use strict';

(() => {
  /* ══════════════════════════════════════════════════════════════════════
     1. Helpers
     ══════════════════════════════════════════════════════════════════════ */

  const $ = (selector) => document.querySelector(selector);

  const HTML_ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (char) => HTML_ESCAPES[char]);

  /** Escapes the text, then turns `code`, **bold** and *italic* into tags. */
  const inline = (text) =>
    escapeHtml(text)
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/\*([^*]+)\*/g, '<em>$1</em>');

  /* ══════════════════════════════════════════════════════════════════════
     2. Saved progress
     ══════════════════════════════════════════════════════════════════════ */

  const STORAGE_KEY = 'kk-learn';

  const progress = {
    read() {
      try {
        return JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? {};
      } catch {
        return {};
      }
    },
    markDone(id) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...this.read(), [id]: true }));
      } catch {
        /* storage is blocked: progress is simply not saved */
      }
    },
  };

  /* ══════════════════════════════════════════════════════════════════════
     3. Lesson steps
     ══════════════════════════════════════════════════════════════════════ */

  const renderText = ({ heading, body = [], list = [] }) => `
    <section class="lesson-step">
      ${heading ? `<h3>${inline(heading)}</h3>` : ''}
      ${body.map((paragraph) => `<p>${inline(paragraph)}</p>`).join('')}
      ${list.length ? `<ul>${list.map((item) => `<li>${inline(item)}</li>`).join('')}</ul>` : ''}
    </section>`;

  const renderCode = ({ label, text }) => `
    <div class="snippet">
      <div class="snippet-bar"><i></i><i></i><i></i><span>${escapeHtml(label)}</span></div>
      <pre>${escapeHtml(text)}</pre>
    </div>`;

  const renderCompare = ({ bad, good }) => {
    const column = (kind, title, items) => `
      <div class="column ${kind}">
        <h4>${title}</h4>
        <ul>${items.map((item) => `<li><code>${escapeHtml(item)}</code></li>`).join('')}</ul>
      </div>`;
    return `<div class="compare">${column('bad', 'Not like this', bad)}${column('good', 'Like this', good)}</div>`;
  };

  /** A shuffled copy, so the right answer is not always in the same place. */
  const shuffled = (list) => {
    const copy = [...list];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };

  /** Options are shown in random order; data-option keeps the position in the lesson data. */
  const renderQuiz = ({ question, options }, index) => `
    <section class="lesson-step quiz" data-quiz="${index}">
      <h3>${inline(question)}</h3>
      <div class="options">
        ${shuffled(options.map((option, position) => ({ option, position })))
          .map(({ option, position }) => `<button type="button" class="option" data-option="${position}">${inline(option.text)}</button>`)
          .join('')}
      </div>
      <p class="answer" aria-live="polite"></p>
    </section>`;

  /** A commit as GitHub shows it: the subject is the title, the rest is the body. */
  const renderGithub = ({ subject, body, hash }) => `
    <div class="gh" role="img" aria-label="A commit on GitHub: ${escapeHtml(subject)}">
      <div class="gh-row">
        <div class="gh-main">
          <div class="gh-title">${escapeHtml(subject)}<span class="gh-dots">&hellip;</span></div>
          <div class="gh-meta"><b>You</b> committed 2 minutes ago</div>
        </div>
        <span class="gh-hash">${escapeHtml(hash)}</span>
      </div>
      <div class="gh-body">
        ${body.map((line) => `<p>${escapeHtml(line).replace(/#\d+/g, '<span class="gh-link">$&</span>')}</p>`).join('')}
      </div>
    </div>`;

  /** The "try it" step is a small terminal: type the command and press Enter. */
  const renderTry = ({ heading, prompt, placeholder }, index) => `
    <section class="lesson-step try" data-try="${index}">
      <h3>${inline(heading)}</h3>
      <p>${inline(prompt)}</p>
      <form class="snippet try-form">
        <div class="snippet-bar"><i></i><i></i><i></i><span>terminal</span></div>
        <label class="prompt-line">
          <span class="ps">$</span>
          <input type="text" class="try-input" spellcheck="false" autocomplete="off" autocapitalize="off" placeholder="${escapeHtml(placeholder)}" aria-label="Type your git commit command here">
        </label>
        <pre class="term-out" aria-live="polite"></pre>
      </form>
      <p class="press-enter">Press Enter to run it.</p>
    </section>`;

  /** A line of code with a gap: the learner types the name that fits. */
  const renderRename = ({ heading, prompt, before, after, placeholder }, index) => `
    <section class="lesson-step try" data-try="${index}">
      <h3>${inline(heading)}</h3>
      <p>${inline(prompt)}</p>
      <form class="snippet try-form">
        <div class="snippet-bar"><i></i><i></i><i></i><span>names.js</span></div>
        <label class="code-line">
          <span>${escapeHtml(before)}</span><input type="text" class="try-input rename-input" spellcheck="false" autocomplete="off" autocapitalize="off" placeholder="${escapeHtml(placeholder)}" aria-label="Name for the variable"><span>${escapeHtml(after)}</span>
        </label>
        <pre class="term-out" aria-live="polite"></pre>
      </form>
      <p class="press-enter">Press Enter to check it.</p>
    </section>`;

  const renderRemember = ({ text }) => `
    <aside class="remember">
      <img src="assets/mascot.webp" width="96" height="126" alt="">
      <div><strong>Remember</strong><p>${inline(text)}</p></div>
    </aside>`;

  const STEP_RENDERERS = {
    text: renderText,
    code: renderCode,
    compare: renderCompare,
    github: renderGithub,
    quiz: renderQuiz,
    try: renderTry,
    rename: renderRename,
    remember: renderRemember,
  };

  /* ══════════════════════════════════════════════════════════════════════
     4. Views: the list and one lesson
     ══════════════════════════════════════════════════════════════════════ */

  const findLesson = (id) => LEARN_LESSONS.find((lesson) => lesson.id === id);

  const renderList = () => {
    const done = progress.read();
    return `
      <h2 class="section-title">Lessons</h2>
      <ol class="lesson-list">
        ${LEARN_LESSONS.map(
          (lesson, index) => `
          <li><a class="lesson-card" href="#${lesson.id}">
            <span class="number">${index + 1}</span>
            <div class="lesson-body">
              <h3>${escapeHtml(lesson.title)}</h3>
              <p>${inline(lesson.summary)}</p>
            </div>
            <span class="chip${done[lesson.id] ? ' done' : ''}">${done[lesson.id] ? 'Done' : `${lesson.minutes} min`}</span>
          </a></li>`,
        ).join('')}
      </ol>`;
  };

  const renderLesson = (lesson) => `
    <a class="back" href="#">← All lessons</a>
    <article class="lesson-view" data-lesson="${lesson.id}">
      <h2>${escapeHtml(lesson.title)}</h2>
      ${lesson.steps.map((step, index) => STEP_RENDERERS[step.type](step, index)).join('')}
      <div class="finish">
        <button type="button" class="btn main" data-action="finish">Finish the lesson</button>
      </div>
    </article>`;

  const show = () => {
    const lesson = findLesson(location.hash.slice(1));
    $('#hero').hidden = Boolean(lesson);
    $('#learn').innerHTML = lesson ? renderLesson(lesson) : renderList();
    window.scrollTo(0, 0);
  };

  /* ══════════════════════════════════════════════════════════════════════
     5. Answers and checks
     ══════════════════════════════════════════════════════════════════════ */

  const answerQuiz = (button) => {
    const section = button.closest('.quiz');
    const lesson = findLesson(button.closest('[data-lesson]').dataset.lesson);
    const quiz = lesson.steps[Number(section.dataset.quiz)];
    const option = quiz.options[Number(button.dataset.option)];

    section.querySelectorAll('.option').forEach((other) => other.classList.remove('is-right', 'is-wrong'));
    button.classList.add(option.correct ? 'is-right' : 'is-wrong');
    const answer = section.querySelector('.answer');
    answer.className = `answer ${option.correct ? 'is-good' : 'is-bad'}`;
    answer.innerHTML = `${option.correct ? 'Right. ' : 'Not quite. '}${inline(option.why)}`;
  };

  /** A short fake commit id, always the same for the same subject. */
  const fakeHash = (text) => {
    let value = 0;
    for (const char of text) value = (value * 31 + char.charCodeAt(0)) >>> 0;
    return value.toString(16).padStart(8, '0').slice(0, 7);
  };

  /** What the mock terminal prints after the command. */
  const terminalOutput = (result, step) => {
    if (step.type === 'rename') {
      if (!result.ok) return `<span class="t-hint">hint: ${escapeHtml(result.message)}</span>`;
      return `<span class="t-git">${escapeHtml(step.before + result.name + step.after)}</span>\n<span class="t-ok"># ${escapeHtml(result.message)}</span>`;
    }
    return result.ok
      ? `<span class="t-git">[main ${fakeHash(result.subject)}] ${escapeHtml(result.subject)}</span>\n<span class="t-git"> 1 file changed, 2 insertions(+)</span>\n<span class="t-ok"># ${escapeHtml(result.message)}</span>`
      : `<span class="t-hint">hint: ${escapeHtml(result.message)}</span>`;
  };

  const submitTry = (form) => {
    const section = form.closest('.try');
    const lesson = findLesson(form.closest('[data-lesson]').dataset.lesson);
    const step = lesson.steps[Number(section.dataset.try)];
    form.querySelector('.term-out').innerHTML = terminalOutput(step.check(form.querySelector('.try-input').value), step);
  };

  const finishLesson = (button) => {
    progress.markDone(button.closest('[data-lesson]').dataset.lesson);
    location.hash = '';
  };

  /* ══════════════════════════════════════════════════════════════════════
     6. Events and start-up
     ══════════════════════════════════════════════════════════════════════ */

  document.addEventListener('click', (event) => {
    const option = event.target.closest('.option');
    if (option) return answerQuiz(option);
    const finish = event.target.closest('[data-action="finish"]');
    if (finish) return finishLesson(finish);
    event.target.closest('.try-form')?.querySelector('.try-input').focus(); // a click anywhere in the terminal
  });

  document.addEventListener('submit', (event) => {
    if (!event.target.matches('.try-form')) return;
    event.preventDefault();
    submitTry(event.target);
  });

  window.addEventListener('hashchange', show);
  show();
})();
