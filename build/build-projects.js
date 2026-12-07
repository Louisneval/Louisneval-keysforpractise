/*
 ╔══════════════════════════════════════════════════════════════════╗
 ║  KEYS & CODE  ·  build-projects.js                               ║
 ║                                                                  ║
 ║  The content of the Build page. Data only, no page logic.        ║
 ║                                                                  ║
 ║  Author    LouisNeval                                            ║
 ║  Created   December 2026                                         ║
 ║  License   MIT                                                   ║
 ╚══════════════════════════════════════════════════════════════════╝
*/

/*
   How a project is written
    - A project belongs to a `level` (see BUILD_LEVELS) and is a list of steps.
    - The learner builds it on their own computer. The page explains, it does not run anything.
    - A step has:
        title     short name of the step
        goal      what we will have at the end of the step
        task      what the learner does, as a list
        expected  { label, text }  what the terminal should show, to compare with
        hints     two hints: where to look, then how to search the web for it
        solution  { label, text }  the code at the end of this step (shown last)
        why       what the files and ideas are for
    - In any text, `backticks` make code and **double stars** make bold.
    - A project with `soon: true` is only an announcement.
*/

'use strict';

/* ══════════════════════════════════════════════════════════════════════
   1. Levels
   ══════════════════════════════════════════════════════════════════════ */

const BUILD_LEVELS = [
  { id: 'starter', title: 'Starter projects', summary: 'Small, useful, done in an evening or two.' },
  { id: 'big', title: 'Big projects', summary: 'More parts, more to be proud of.' },
];

/* ══════════════════════════════════════════════════════════════════════
   2. Projects
   ══════════════════════════════════════════════════════════════════════ */

const BUILD_PROJECTS = [
  {
    id: 'tidy',
    level: 'starter',
    title: 'Folder tidy-up script',
    summary: 'A Python script that sorts the files of a messy folder into folders by type.',
    language: 'Python',
    minutes: 120,
    needs: ['Python 3.10 or newer', 'A terminal', 'A code editor, like VS Code', 'Git and a GitHub account (for the last step)'],
    result: [
      'You run `python tidy.py ~/Downloads --dry-run` and it shows what it would do.',
      'Without `--dry-run` it moves every file into `images`, `documents`, `archives` or `other`.',
      'Every move is written to a log, and the rules live in a file you can edit.',
    ],
    steps: [
      {
        title: 'Create the project',
        goal: 'A project folder with its own Python environment, and a script that runs.',
        task: [
          'Make a folder called `tidy-project` and open a terminal inside it.',
          'Create a virtual environment named `.venv` and turn it on.',
          'Make a file `tidy.py` with one line that prints a message. Run it.',
        ],
        expected: { label: 'terminal', text: '$ python tidy.py\nHello from tidy' },
        hints: [
          'The command for a virtual environment starts with `python -m venv`. Turning it on is a different command on Windows and on Mac.',
          'Search: "python create virtual environment venv activate windows" (or macos).',
        ],
        solution: {
          label: 'terminal',
          text:
            'mkdir tidy-project\ncd tidy-project\n\n' +
            '# create and turn on the environment\npython3 -m venv .venv\nsource .venv/bin/activate        # Mac and Linux\n' +
            '.venv\\Scripts\\activate           # Windows\n\n' +
            '# tidy.py\nprint("Hello from tidy")',
        },
        why: [
          '`.venv` is a private box for this project\'s Python packages. Two projects can then use different versions without fighting.',
          '`tidy.py` is the whole script. A first run that prints one line proves that Python, the folder and the editor all work, before anything gets complicated.',
        ],
      },
      {
        title: 'Make a safe playground',
        goal: 'A folder with fake files to practise on, so you never risk your real ones.',
        task: [
          'Write a second script `make_playground.py`.',
          'It makes a folder `playground` and puts about nine **empty** files in it: `holiday.jpg`, `cv.pdf`, `notes.txt`, `backup.zip`, `song.mp3`, `README` and so on.',
          'If the folder exists, the script removes it first, so you can reset the playground at any time.',
        ],
        expected: { label: 'terminal', text: '$ python make_playground.py\nCreated 9 empty files in playground/' },
        hints: [
          'Look at the `pathlib` module: `Path("playground").mkdir()` and `Path.touch()`. To remove a folder with its files, look at `shutil.rmtree`.',
          'Search: "python create empty file pathlib touch" and "python delete folder with contents shutil".',
        ],
        solution: {
          label: 'make_playground.py',
          text:
            'import shutil\nfrom pathlib import Path\n\nPLAYGROUND = Path("playground")\nFILES = [\n' +
            '    "holiday.jpg", "logo.png", "cv.pdf", "notes.txt", "report.docx",\n' +
            '    "backup.zip", "song.mp3", "README", "Photo.JPG",\n]\n\n' +
            'if PLAYGROUND.exists():\n    shutil.rmtree(PLAYGROUND)\nPLAYGROUND.mkdir()\n\n' +
            'for name in FILES:\n    (PLAYGROUND / name).touch()\n\n' +
            'print(f"Created {len(FILES)} empty files in {PLAYGROUND}/")',
        },
        why: [
          'A tool that moves files is a tool that can lose files. We practise on fake ones first. This is how real developers work too: test data first, real data later.',
          'The files are empty because the script only looks at the **name**, never at what is inside.',
          '`Photo.JPG` is there on purpose. Capital letters in an extension will matter in the next step.',
        ],
      },
      {
        title: 'Sort the files by type',
        goal: 'The script lists every file in the playground and says which kind it is.',
        task: [
          'Make a dictionary `KINDS` that maps a kind (`images`, `documents`, `archives`) to its file extensions.',
          'Write a function `kind_of(path)` that returns the kind of a file, or `"other"` if it is unknown.',
          'Loop over the files in `playground` and print one line for each: the name and its kind. Only files, not folders.',
        ],
        expected: {
          label: 'terminal',
          text: '$ python tidy.py\nPhoto.JPG    -> images\nREADME       -> other\nbackup.zip   -> archives\ncv.pdf       -> documents\nholiday.jpg  -> images\n...',
        },
        hints: [
          'A `Path` has `.suffix` for the extension, `.name` for the name, `.is_file()` to tell a file from a folder, and `.iterdir()` lists a folder. Use `.lower()` so `.JPG` and `.jpg` count the same.',
          'Search: "python pathlib suffix iterdir is_file" and "python check if value is in a set".',
        ],
        solution: {
          label: 'tidy.py',
          text:
            'from pathlib import Path\n\nPLAYGROUND = Path("playground")\n\nKINDS = {\n' +
            '    "images": {".jpg", ".jpeg", ".png", ".gif"},\n' +
            '    "documents": {".pdf", ".docx", ".txt"},\n' +
            '    "archives": {".zip", ".tar", ".gz"},\n}\n\n\n' +
            'def kind_of(path):\n    for kind, extensions in KINDS.items():\n' +
            '        if path.suffix.lower() in extensions:\n            return kind\n    return "other"\n\n\n' +
            'for path in sorted(PLAYGROUND.iterdir()):\n    if path.is_file():\n' +
            '        print(f"{path.name:12} -> {kind_of(path)}")',
        },
        why: [
          'The rules are **data** (the dictionary) and the decision is a small **function**. Later we move the data into a file without touching the function. That split is the clean-coding habit from the Learn page.',
          'Extensions are stored in a `set` because "is it in there?" is exactly what a set is for.',
          'Everything unknown goes to `"other"`. The function always has an answer, so the rest of the script never needs to ask "what if there is no kind?".',
        ],
      },
      {
        title: 'Move the files',
        goal: 'Each file ends up in a folder named after its kind.',
        task: [
          'Put the loop into a function `tidy(folder)`.',
          'For each file: make the target folder if it does not exist, then move the file into it.',
          'Print one line for every move. Then run `make_playground.py` and the script, and look at the playground.',
        ],
        expected: {
          label: 'terminal',
          text: '$ python tidy.py\nmoved Photo.JPG -> images/\nmoved README -> other/\nmoved backup.zip -> archives/\n...\n\n$ ls playground\narchives  documents  images  other',
        },
        hints: [
          'Make a folder with `target.mkdir(exist_ok=True)`. Moving is `shutil.move(source, destination)`. A path joins with `/`: `folder / "images"`.',
          'Search: "python shutil.move file to folder" and "pathlib mkdir exist_ok".',
        ],
        solution: {
          label: 'tidy.py',
          text:
            'import shutil\nfrom pathlib import Path\n\nPLAYGROUND = Path("playground")\n\nKINDS = {\n' +
            '    "images": {".jpg", ".jpeg", ".png", ".gif"},\n' +
            '    "documents": {".pdf", ".docx", ".txt"},\n' +
            '    "archives": {".zip", ".tar", ".gz"},\n}\n\n\n' +
            'def kind_of(path):\n    for kind, extensions in KINDS.items():\n' +
            '        if path.suffix.lower() in extensions:\n            return kind\n    return "other"\n\n\n' +
            'def tidy(folder):\n    for path in sorted(folder.iterdir()):\n        if not path.is_file():\n            continue\n' +
            '        target = folder / kind_of(path)\n        target.mkdir(exist_ok=True)\n' +
            '        shutil.move(str(path), str(target / path.name))\n        print(f"moved {path.name} -> {target.name}/")\n\n\n' +
            'tidy(PLAYGROUND)',
        },
        why: [
          '`if not path.is_file(): continue` skips the folders we just created. Without it, a second run would try to move `images` into `images`.',
          '`exist_ok=True` means "make the folder, and do not complain if it is already there".',
          'Run `make_playground.py` before each test. Moved files stay moved, so you reset the playground to try again.',
        ],
      },
      {
        title: 'Add a safe mode',
        goal: 'A dry run that only says what would happen, and changes nothing.',
        task: [
          'Give `tidy` a second argument `dry_run`.',
          'When it is true, print `would move ...` and do **not** touch the files. Do not even create the folders.',
          'Run it as a dry run first. Check that the playground did not change. Then run it for real.',
        ],
        expected: {
          label: 'terminal',
          text: '$ python tidy.py\nwould move Photo.JPG -> images/\nwould move README -> other/\n...\n\n$ ls playground\nPhoto.JPG  README  backup.zip  cv.pdf ...   <- nothing moved',
        },
        hints: [
          'An `if dry_run:` with a `continue` inside it, placed before the `mkdir` and the `move`, is enough.',
          'Search: "dry run mode script what is it" if the idea is new. The code is only an if.',
        ],
        solution: {
          label: 'tidy.py (the changed function)',
          text:
            'def tidy(folder, dry_run=True):\n    for path in sorted(folder.iterdir()):\n        if not path.is_file():\n            continue\n' +
            '        target = folder / kind_of(path)\n        if dry_run:\n            print(f"would move {path.name} -> {target.name}/")\n            continue\n' +
            '        target.mkdir(exist_ok=True)\n        shutil.move(str(path), str(target / path.name))\n' +
            '        print(f"moved {path.name} -> {target.name}/")\n\n\n' +
            'tidy(PLAYGROUND, dry_run=True)',
        },
        why: [
          'A dry run is the seat belt of every script that changes things. Real tools have it too: `git clean -n`, `rsync --dry-run`.',
          '`dry_run=True` is the default on purpose. If you forget the argument, the script does the safe thing.',
        ],
      },
      {
        title: 'Keep a log',
        goal: 'Every line the script prints is also saved in `tidy.log`, with the time.',
        task: [
          'Write a small function `say(message)` that prints the message **and** appends it to `tidy.log` with the date and time.',
          'Use `say` instead of `print` in `tidy`.',
          'Run the script twice and open `tidy.log`.',
        ],
        expected: {
          label: 'tidy.log',
          text: '2026-12-07 19:11:54  would move Photo.JPG -> images/\n2026-12-07 19:11:54  would move README -> other/\n...',
        },
        hints: [
          'Open a file for adding with `open("tidy.log", "a")` (the `a` is for append). `datetime.now()` gives the time, and an f-string can format it: `f"{datetime.now():%Y-%m-%d %H:%M:%S}"`.',
          'Search: "python append line to file with timestamp".',
        ],
        solution: {
          label: 'tidy.py (the new function)',
          text:
            'from datetime import datetime\n\nLOG_FILE = Path("tidy.log")\n\n\n' +
            'def say(message):\n    print(message)\n    with LOG_FILE.open("a", encoding="utf-8") as log:\n' +
            '        log.write(f"{datetime.now():%Y-%m-%d %H:%M:%S}  {message}\\n")',
        },
        why: [
          'If something goes wrong tomorrow, the log tells you what the script did. A script without a log is a script you cannot trust.',
          '`with ... as log` closes the file for you, even if an error happens in the middle.',
          'One `say` function means there is one place to change if you later want to log differently.',
        ],
      },
      {
        title: 'Move the rules to a file',
        goal: 'The kinds and their extensions live in `config.json`, so anyone can change them without touching code.',
        task: [
          'Create `config.json` with the same kinds as your dictionary. JSON has no sets, so use lists.',
          'Write `load_kinds()` that reads the file and returns the dictionary, with every list turned back into a set.',
          'Delete the old `KINDS` dictionary from the code. Add a `.rar` extension to `archives` in the file and check that it works.',
        ],
        expected: {
          label: 'config.json',
          text: '{\n  "images": [".jpg", ".jpeg", ".png", ".gif"],\n  "documents": [".pdf", ".docx", ".txt"],\n  "archives": [".zip", ".tar", ".gz"]\n}',
        },
        hints: [
          'Use the `json` module: `json.load(file)` gives you a dictionary. A dictionary comprehension can change every list into a set: `{kind: set(items) for kind, items in data.items()}`.',
          'Search: "python read json file into dictionary".',
        ],
        solution: {
          label: 'tidy.py (the new part)',
          text:
            'import json\n\nCONFIG_FILE = Path("config.json")\n\n\n' +
            'def load_kinds():\n    with CONFIG_FILE.open(encoding="utf-8") as file:\n' +
            '        return {kind: set(extensions) for kind, extensions in json.load(file).items()}\n\n\n' +
            'KINDS = load_kinds()',
        },
        why: [
          'Rules that change often belong in data, not in code. Someone who does not know Python can still edit a JSON file.',
          'This is the clean-coding idea again: the code says **how**, the config says **what**.',
        ],
      },
      {
        title: 'Run it from the terminal',
        goal: 'A real command: `python tidy.py some-folder --dry-run`.',
        task: [
          'Use `argparse` to read the folder to tidy and an optional `--dry-run` flag.',
          'Put the starting code in a function `main()` and call it only when the file is run directly.',
          'If the folder does not exist, stop with a clear message. Try `python tidy.py -h`.',
        ],
        expected: {
          label: 'terminal',
          text: '$ python tidy.py playground --dry-run\nwould move Photo.JPG -> images/\n...\n\n$ python tidy.py nofolder\nusage: tidy.py [-h] [--dry-run] folder\ntidy.py: error: nofolder is not a folder',
        },
        hints: [
          'Read the `argparse` documentation example: `add_argument("folder", type=Path)` and `add_argument("--dry-run", action="store_true")`. `parser.error("...")` stops with a message.',
          'Search: "python argparse positional argument and flag example" and "python if __name__ == __main__ why".',
        ],
        solution: {
          label: 'tidy.py (the end of the file)',
          text:
            'import argparse\n\n\n' +
            'def main():\n    parser = argparse.ArgumentParser(description="Sort the files of a folder into folders by type.")\n' +
            '    parser.add_argument("folder", type=Path, help="the folder to tidy")\n' +
            '    parser.add_argument("--dry-run", action="store_true", help="only show what would happen")\n' +
            '    args = parser.parse_args()\n\n' +
            '    if not args.folder.is_dir():\n        parser.error(f"{args.folder} is not a folder")\n' +
            '    tidy(args.folder, args.dry_run)\n\n\n' +
            'if __name__ == "__main__":\n    main()',
        },
        why: [
          'Until now the folder was written inside the script. Now it is an **input**, so the same script works on any folder.',
          '`--dry-run` is a flag: present means true, absent means false. The script is now safe by default **and** easy to try.',
          '`if __name__ == "__main__"` means "run this only when the file is started directly", so other scripts can import the functions without running them.',
        ],
      },
      {
        title: 'Share it',
        goal: 'The project is on GitHub with a README that someone else can follow.',
        task: [
          'Write `README.md`: what the script does, how to run it, and an example of the output.',
          'Add a `.gitignore` for `.venv/`, `playground/` and `tidy.log`.',
          'Commit in small steps with clean commit messages (see the lesson on commits), then push to a new GitHub repository.',
        ],
        expected: {
          label: 'terminal',
          text: '$ git log --oneline\n4f2a9c1 docs: add the README\n9b3d7e0 chore: add .gitignore\n1c8e5a2 feat: read the rules from config.json\n...',
        },
        hints: [
          'A good README answers three questions: what is this, how do I run it, and what will I see? A short block of output is worth a hundred words.',
          'Search: "github create repository push existing local project" and "gitignore python venv".',
        ],
        solution: {
          label: 'README.md',
          text:
            '# tidy\n\nSorts the files of a folder into folders by type.\n\n## Use\n\n```\npython tidy.py ~/Downloads --dry-run   # only show what would happen\npython tidy.py ~/Downloads             # do it\n```\n\n' +
            'The rules are in `config.json`. Every move is written to `tidy.log`.\n\n## Example\n\n```\nwould move holiday.jpg -> images/\nwould move cv.pdf -> documents/\n```',
        },
        why: [
          'The README is the front door. Without it, nobody knows what the project does, even if the code is great.',
          'The `.gitignore` keeps the environment, the test files and the log out of the history. They are not part of the project.',
          'Small commits with clear messages are what a recruiter or a teammate reads first. You will find the history is a kind of story of your project.',
        ],
      },
    ],
  },
  /* ── Coming soon ─────────────────────────────────────────────────────── */
  {
    id: 'habits-api',
    level: 'big',
    soon: true,
    title: 'Habit tracker API',
    summary: 'A small Python server that stores habits and talks JSON.',
  },
];
