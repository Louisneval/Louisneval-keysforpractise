/*
 ╔══════════════════════════════════════════════════════════════════╗
 ║  KEYS & CODE  ·  build.js                                        ║
 ║                                                                  ║
 ║  The Build page: the project list and the step-by-step reader.   ║
 ║  The content lives in build-projects.js.                         ║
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

  /** Escapes the text, then turns `code` and **bold** into tags. */
  const inline = (text) =>
    escapeHtml(text)
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');

  /* ══════════════════════════════════════════════════════════════════════
     2. Saved progress: { projectId: { stepIndex: true } }
     ══════════════════════════════════════════════════════════════════════ */

  const STORAGE_KEY = 'kk-build';

  const progress = {
    read() {
      try {
        return JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? {};
      } catch {
        return {};
      }
    },
    /** Flips one step between done and not done. */
    toggle(projectId, stepIndex) {
      const all = this.read();
      const steps = { ...all[projectId] };
      if (steps[stepIndex]) delete steps[stepIndex];
      else steps[stepIndex] = true;
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...all, [projectId]: steps }));
      } catch {
        /* storage is blocked: progress is simply not saved */
      }
    },
  };

  /** Bonus steps do not count: the project is finished when every normal step is done. */
  const coreSteps = (project) => project.steps.filter((step) => !step.bonus);

  const bonusNote = (project) => {
    const bonus = project.steps.length - coreSteps(project).length;
    return bonus ? ` (+${bonus} bonus)` : '';
  };

  const doneCount = (project, saved) => project.steps.filter((step, index) => !step.bonus && saved[project.id]?.[index]).length;

  /* ══════════════════════════════════════════════════════════════════════
     3. The project list
     ══════════════════════════════════════════════════════════════════════ */

  const renderCard = (project, number, saved) => {
    const body = `
      <span class="number">${number}</span>
      <div class="lesson-body">
        <h3>${escapeHtml(project.title)}</h3>
        <p>${inline(project.summary)}</p>
      </div>`;
    if (project.soon) return `<li><div class="lesson-card soon">${body}<span class="chip">Coming soon</span></div></li>`;
    const done = doneCount(project, saved);
    const total = coreSteps(project).length;
    const chip =
      done === total
        ? '<span class="chip done">Done</span>'
        : `<span class="chip">${done ? `${done}/${total} steps` : `${project.language} · ${total} steps`}</span>`;
    return `<li><a class="lesson-card" href="#${project.id}">${body}${chip}</a></li>`;
  };

  const renderLevel = (level, saved) => {
    const projects = BUILD_PROJECTS.filter((project) => project.level === level.id);
    const ready = projects.filter((project) => !project.soon);
    const count = ready.length ? `${ready.length} ready` : 'Coming soon';
    return `
      <section class="category">
        <header class="category-head">
          <div><h2>${escapeHtml(level.title)}</h2><p>${escapeHtml(level.summary)}</p></div>
          <span class="count">${count}</span>
        </header>
        <ol class="lesson-list">${projects.map((project, index) => renderCard(project, index + 1, saved)).join('')}</ol>
      </section>`;
  };

  const renderList = () => {
    const saved = progress.read();
    return BUILD_LEVELS.map((level) => renderLevel(level, saved)).join('');
  };

  /* ══════════════════════════════════════════════════════════════════════
     4. One project
     ══════════════════════════════════════════════════════════════════════ */

  const renderSnippet = ({ label, text }) => `
    <div class="snippet">
      <div class="snippet-bar"><i></i><i></i><i></i><span>${escapeHtml(label)}</span></div>
      <pre>${escapeHtml(text)}</pre>
    </div>`;

  /** A worked example: run it first, then do the task. `lines` explain it. */
  const renderExample = ({ intro, label, text, lines = [] }) => `
    <div class="example">
      <h4>Look at this first</h4>
      <p>${inline(intro)}</p>
      ${renderSnippet({ label, text })}
      ${lines.length ? `<ul>${lines.map((line) => `<li>${inline(line)}</li>`).join('')}</ul>` : ''}
    </div>`;

  const renderBefore = ({ heading, intro, label, text, lines = [] }) => `
    <section class="before">
      <h4>${escapeHtml(heading)}</h4>
      <p>${inline(intro)}</p>
      ${renderSnippet({ label, text })}
      ${lines.length ? `<ul>${lines.map((line) => `<li>${inline(line)}</li>`).join('')}</ul>` : ''}
    </section>`;

  const renderWarning = (text) => `<p class="warning"><strong>Careful.</strong> ${inline(text)}</p>`;

  const renderCheck = (items) => `
    <div class="check">
      <h4>You are done if</h4>
      <ul>${items.map((item) => `<li>${inline(item)}</li>`).join('')}</ul>
    </div>`;

  const renderTrouble = (items) => `
    <div class="trouble">
      <h4>If you see an error</h4>
      <ul>${items.map(({ error, fix }) => `<li><strong>${inline(error)}</strong>: ${inline(fix)}</li>`).join('')}</ul>
    </div>`;

  /** The solution can be one snippet or a list of them. */
  const renderSolution = (solution) => {
    const snippets = [].concat(solution);
    return `<details class="solution"><summary>The solution (try on your own first)</summary>${snippets.map(renderSnippet).join('')}</details>`;
  };

  const renderStep = (step, index, done) => `
    <section class="build-step${done ? ' is-done' : ''}${step.bonus ? ' is-bonus' : ''}" data-step="${index}">
      <header class="step-head">
        <span class="number">${index + 1}</span>
        <h3>${escapeHtml(step.title)}</h3>
        ${step.bonus ? '<span class="chip">Bonus</span>' : ''}
      </header>

      <p class="goal"><strong>Goal.</strong> ${inline(step.goal)}</p>

      ${step.warning ? renderWarning(step.warning) : ''}

      ${step.example ? renderExample(step.example) : ''}

      <h4>Your task</h4>
      <ul>${step.task.map((item) => `<li>${inline(item)}</li>`).join('')}</ul>

      <h4>What you should see</h4>
      ${renderSnippet(step.expected)}

      ${step.check ? renderCheck(step.check) : ''}
      ${step.trouble ? renderTrouble(step.trouble) : ''}

      <div class="hints">
        <details><summary>Hint 1: where to look</summary><p>${inline(step.hints[0])}</p></details>
        <details><summary>Hint 2: how to search for it</summary><p>${inline(step.hints[1])}</p></details>
        ${step.solution ? renderSolution(step.solution) : ''}
      </div>

      <div class="why">
        <h4>Why we do this</h4>
        ${step.why.map((paragraph) => `<p>${inline(paragraph)}</p>`).join('')}
      </div>

      <button type="button" class="btn step-done" data-action="toggle" aria-pressed="${done}">${done ? 'Done ✓' : 'I did this step'}</button>
    </section>`;

  const renderProject = (project) => {
    const saved = progress.read()[project.id] ?? {};
    const finished = doneCount(project, progress.read());
    return `
      <a class="back" href="#">← All projects</a>
      <article class="project-view" data-project="${project.id}">
        <h2>${escapeHtml(project.title)}</h2>
        <p class="lead-in">${inline(project.summary)}</p>

        <div class="project-meta">
          <section>
            <h4>You will need</h4>
            <ul>${project.needs.map((item) => `<li>${inline(item)}</li>`).join('')}</ul>
          </section>
          <section>
            <h4>At the end you have</h4>
            <ul>${project.result.map((item) => `<li>${inline(item)}</li>`).join('')}</ul>
          </section>
        </div>

        ${project.warning ? renderWarning(project.warning) : ''}

        ${project.before ? renderBefore(project.before) : ''}

        <p class="how-to">Do it on your own computer, one step at a time. Each step starts with a small example: run it first, then do the task. If you get stuck, open the hints one by one. On the web you will find other code for the same job. That is normal: if it works, it is fine. An error that you find and fix yourself is the real learning.</p>
        <p class="progress-line" aria-live="polite"><span>${finished}/${coreSteps(project).length}</span> steps done${bonusNote(project)}</p>

        ${project.steps
          .map((step, index) => {
            const firstBonus = step.bonus && !project.steps[index - 1]?.bonus;
            const divider = firstBonus ? '<p class="bonus-note">The project is finished. These steps are extra, for when you want more.</p>' : '';
            return divider + renderStep(step, index, Boolean(saved[index]));
          })
          .join('')}
      </article>`;
  };

  /* ══════════════════════════════════════════════════════════════════════
     5. Views and events
     ══════════════════════════════════════════════════════════════════════ */

  const findProject = (id) => BUILD_PROJECTS.find((project) => project.id === id && !project.soon);

  const show = () => {
    const project = findProject(location.hash.slice(1));
    $('#hero').hidden = Boolean(project);
    $('#build').innerHTML = project ? renderProject(project) : renderList();
    window.scrollTo(0, 0);
  };

  /** Updates one step and the counter without redrawing the page, so the scroll stays. */
  const toggleStep = (button) => {
    const section = button.closest('.build-step');
    const view = button.closest('[data-project]');
    const project = findProject(view.dataset.project);
    progress.toggle(project.id, Number(section.dataset.step));

    const done = Boolean(progress.read()[project.id]?.[section.dataset.step]);
    section.classList.toggle('is-done', done);
    button.setAttribute('aria-pressed', String(done));
    button.textContent = done ? 'Done ✓' : 'I did this step';
    view.querySelector('.progress-line span').textContent = `${doneCount(project, progress.read())}/${coreSteps(project).length}`;
  };

  document.addEventListener('click', (event) => {
    const toggle = event.target.closest('[data-action="toggle"]');
    if (toggle) toggleStep(toggle);
  });

  window.addEventListener('hashchange', show);
  show();
})();
