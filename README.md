```
#   # ##### #   #  ####                ####  ###  ####  #####
#  #  #      # #  #           #       #     #   # #   # #
###   ####    #    ###       ###      #     #   # #   # ####
#  #  #       #       #       #       #     #   # #   # #
#   # #####   #   ####                 ####  ###  ####  #####
```

**A typing trainer for programmers, with a place to learn clean coding.**
Three pages on one site:

- **Practice** is a gym for your fingers: terminal commands, SQL, editor
  shortcuts and the weird symbols that live in real code.
- **Learn** is a set of short tutorials about writing code other people can
  read: clean commits, good names and more. A small robot cat guides you.
- **Build** is for real projects you make yourself on your own computer. The
  page shows the way and explains every file and step. The errors are yours to fix.

```
        .---------------------------------------------------------.
        |  [Terminal] [SQL] [Visual Studio] [Code]    Win | Mac   |
        |---------------------------------------------------------|
        |  Lessons        |  Step 3 of 6  Write the code to a file|
        |  > Python       |  .--------------------------------.   |
        |    JavaScript   |  | C:\dev\hello> nano hello.py    |   |
        |    C            |  |                                |   |
        |    Rust         |  '--------------------------------'   |
        |    Git          |  TIME 0:12  WPM 41  ACC 97%  ERR 1    |
        '---------------------------------------------------------'
```

---

## Practice

```
 +-----------+     +-----------+     +----------------+     +-----------+
 | TERMINAL  | --> |    SQL    | --> | VISUAL STUDIO  | --> |   CODE    |
 | 14 lessons|     | 4 lessons |     |  12 lessons    |     | 9 snippets|
 +-----------+     +-----------+     +----------------+     +-----------+
  type commands     type queries      press shortcuts        type real code
  see the output    see the table     see the result         with brackets
```

39 lessons in total.

### 1. Terminal

You type the commands that really make "Hello, World" happen:

```
C:\dev> mkdir hello
C:\dev> cd hello
C:\dev\hello> nano hello.py
```

Then a nano screen opens right inside the page: type the code and save it.
Both common ways work, no setting needed. The page follows whichever you start with:

- `Ctrl+O`, `Enter`, `Ctrl+X` (write out, confirm the name, exit)
- `Ctrl+X`, `Y`, `Enter` (exit, answer yes, confirm the name)

```
C:\dev\hello> cat hello.py
print("Hello, World!")
C:\dev\hello> python hello.py
Hello, World!
```

Python, JavaScript, C, C++, Java, Go, Rust, C#, plus Git, venv + pip, npm and
Docker. On Mac the prompt becomes `~/dev %` and the commands switch to zsh style
(`python3`, `cat`, `./hello`). nano is built into macOS; on Windows it comes
with Git Bash and WSL.

### 2. SQL

```
sql> SELECT name FROM users WHERE age > 30;
name
----
Oleg
```

Create a table, insert rows, update, delete, JOIN, GROUP BY, indexes, transactions.
Keywords are uppercase, so your Shift finger gets a workout.

### 3. Visual Studio (and VS Code)

Type code and press shortcuts like in a real editor, and watch what happens.
A dot on the tab shows unsaved changes, and a shortcut that teaches something
makes the editor glow once.

```
   F9    ->  (o) red dot on line 13            [breakpoint]
   F5    ->  >   yellow line + Locals panel    [a = 5, b = 0]
   F11   ->  jump inside Twice()               [n = 5]
   F10   ->  step over, Locals update
   F5    ->  program ends, Output: 10
```

**Emmet.** Type a tiny word, press Tab, get a lot of markup, and see the page.

```
   you type          you get
   ------------      ----------------------------------------
   !          Tab -> <!DOCTYPE html> ... the whole skeleton
   ul>li*3    Tab -> <ul> with three <li>
   nav>ul>li*3>a  -> a menu with three links
   div.card>h2.title+p -> a card with classes
   link:css   Tab -> <link rel="stylesheet" href="style.css">
   df         Tab -> display: flex;
   jcc        Tab -> justify-content: center;
```

The result panel renders it like a browser, so you see the boxes move.

### 4. Code

Nine real snippets (Python, JS, C#, Java, C++, Go, Rust, SQL, HTML).
Indentation fills itself in after Enter, so you only practice the hard stuff:

```
   { }  [ ]  ( )  =>  ::  <>  ->  !=  ;  `  $ {  |  &  \n
```

### Windows or Mac

Flip the switch in the top right corner.

```
   Windows (Visual Studio)        Mac (VS Code keymap)
   -----------------------        --------------------
   Ctrl+S                         Cmd+S
   Ctrl+K Ctrl+C                  Cmd+/
   Ctrl+Shift+L                   Cmd+Shift+K
   Ctrl+R Ctrl+R                  F2
   Alt+Up                         Option+Up
```

Visual Studio for Mac was retired, so the Mac mode follows VS Code.
On a MacBook hold `fn` together with F1 to F12. Shortcuts with symbols such as
`/` also work on other keyboard layouts, for example Finnish.
A lesson you finish on one system shows as done on the other too.

### How the typing works

```
   typed key is right  ->  green letter
   typed key is wrong  ->  red block, Backspace fixes it
   Enter (terminal)    ->  sends the line only if it is exactly right
   Esc (shortcuts)     ->  skip this one
```

Stats on top: **time**, **WPM**, **accuracy**, **errors**. Your best result per
lesson and your daily streak are remembered in your browser.

---

## Learn

Short lessons with text, examples, quizzes and small "try it" tasks, grouped
in categories:

```
   Clean coding             Git habits              Reading and fixing code
   ----------------------   ---------------------   -------------------------
   [x] Clean commits        [ ] Small commits       [ ] Read an error message
   [x] Good names           [ ] Branches and PRs    [ ] Debug step by step
   [x] Small functions      [ ] What not to commit  [ ] Ask a good question
   [ ] Comments             [ ] Undo safely
   [ ] Don't repeat
   [ ] Error messages
   [ ] A good README
```

Lessons marked "soon" are on the way. Progress is kept in your browser.

---

## Build

Projects with steps. Each step has a goal, a task, the output you should see,
two hints (where to look, how to search the web) and the solution, closed by
default. Then a short "why we do this".

```
   Starter projects                 Big projects
   ------------------------------   ------------------------------
   [x] Folder tidy-up script        [ ] Habit tracker API
       (Python, 12 steps + 2 bonus)
```

Everything runs on your computer, so the page only explains and keeps track
of the steps you finished.

---

## Good to know

```
   [!]  Click inside the page first, or the keys go nowhere.
   [!]  Wrong keyboard layout?  A banner will ask you to switch to English.
   [!]  The browser may steal some shortcuts.  Press Esc and move on.
   [!]  Needs a physical keyboard.  Phones and tablets need not apply.
   [!]  Terminal and SQL are simulated.  Nothing is really executed.
```

## A tiny training plan

```
   Day 1-2   Terminal: Python + Git            (10 min)
   Day 3-4   Visual Studio shortcuts           (10 min)
   Day 5     Emmet: list, nav, card            (10 min)
   Day 6     Code snippets with brackets       (10 min)
   Day 7     A Learn lesson, then beat your best time
```

```
        ( o_o)  <- you, after one week
       /|    |\
        |_||_|        "I did not even look at the keyboard."
```

---

## Project structure

```
   index.html        Practice page (stays in the root for GitHub Pages)
   learn.html        Learn page
   build.html        Build page
   style.css         Styles shared by all pages
   practice/         Code of the Practice page
     app.js            the trainer: typing, nano, editor, streak
     lessons.js        all lessons and snippets (data)
     highlight.js      syntax colours
     intro.js, intro.css   the welcome screen
   learn/            Code of the Learn page
     learn.js          the renderer: steps, quizzes, progress
     learn-lessons.js  all lessons and categories (data)
     learn.css         styles of the Learn page
   build/            Code of the Build page
     build.js          the renderer: steps, hints, progress
     build-projects.js all projects (data)
     build.css         styles of the Build page
   assets/           Images (the mascot)
   tests/            Automatic tests
   .github/          The workflow that runs the tests
```

No build step and no dependencies: plain HTML, CSS and JavaScript.

## Run and test

Open `index.html` in a browser, or start any static server in the folder:

```
python3 -m http.server
```

Tests need Node 22 or newer:

```
npm test
```

They check that every lesson can be finished, that saving in nano works, that
progress and streaks are stored right, and that all pages link to files that
exist. GitHub runs them on every push.

## Contributing

- A new **Practice** lesson goes into `practice/lessons.js`. Copy a similar
  lesson and change it.
- A new **Learn** lesson goes into `learn/learn-lessons.js`. Replace a `soon`
  placeholder or add a lesson from steps (`text`, `code`, `compare`, `quiz`,
  `try` and others).
- A new **Build** project goes into `build/build-projects.js`. Try every
  solution on a real computer before you add it.
- Run `npm test` before you open a pull request.
- Keep commits small and the messages short, like `feat: add a Vim lesson`
  or `fix: Tab works in nano`.

## License

MIT, see [LICENSE](LICENSE). The language logos are loaded from the open-source
devicon set and belong to their respective owners.
