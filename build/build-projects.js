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
        bonus     true for an extra step: it does not count for finishing the project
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

/* Python code is written with String.raw, so a backslash stays a backslash. */
const py = String.raw;

const BUILD_PROJECTS = [
  {
    id: 'tidy',
    level: 'starter',
    title: 'Folder tidy-up script',
    summary: 'A Python script that sorts the files of a messy folder into folders by type, and never loses one.',
    language: 'Python',
    minutes: 150,
    needs: ['Python 3.10 or newer', 'A terminal', 'A code editor, like VS Code', 'Git and a GitHub account (for the last step)'],
    result: [
      'You run `python tidy.py ~/Downloads --dry-run` and it shows what it would do.',
      'Without `--dry-run` it moves every file into `images`, `documents`, `archives` or `other`.',
      'It never overwrites a file, writes a log, and the rules live in a file you can edit.',
      'Bonus: automatic tests, and an undo for the last run.',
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
          text: py`mkdir tidy-project
cd tidy-project

# create and turn on the environment
python3 -m venv .venv
source .venv/bin/activate        # Mac and Linux
.venv\Scripts\activate           # Windows

# tidy.py
print("Hello from tidy")`,
        },
        why: [
          "`.venv` is a private box for this project's Python packages. Two projects can then use different versions without fighting.",
          '`tidy.py` is the whole script. A first run that prints one line proves that Python, the folder and the editor all work, before anything gets complicated.',
        ],
      },
      {
        title: 'Make a safe playground',
        goal: 'A folder with fake files to practise on, so you never risk your real ones.',
        task: [
          'Write a second script `make_playground.py`.',
          'It makes a folder `playground` and puts nine **empty** files in it: `holiday.jpg`, `logo.png`, `cv.pdf`, `notes.txt`, `report.docx`, `backup.zip`, `song.mp3`, `README` and `Photo.JPG`.',
          'Also make a folder `playground/images` with one **old** file in it, `holiday.jpg`, that contains the text `the old photo`. We will need it in a few steps.',
          'If the playground exists, the script removes it first, so you can reset it at any time.',
        ],
        expected: { label: 'terminal', text: '$ python make_playground.py\nCreated 9 empty files and images/holiday.jpg in playground/' },
        hints: [
          'Look at the `pathlib` module: `Path("playground").mkdir()`, `Path.touch()` and `Path.write_text()`. To remove a folder with its files, look at `shutil.rmtree`.',
          'Search: "python create empty file pathlib touch" and "python delete folder with contents shutil".',
        ],
        solution: {
          label: 'make_playground.py',
          text: py`import shutil
from pathlib import Path

PLAYGROUND = Path("playground")
FILES = [
    "holiday.jpg", "logo.png", "cv.pdf", "notes.txt", "report.docx",
    "backup.zip", "song.mp3", "README", "Photo.JPG",
]

if PLAYGROUND.exists():
    shutil.rmtree(PLAYGROUND)
PLAYGROUND.mkdir()

for name in FILES:
    (PLAYGROUND / name).touch()

# an old photo that is already in the images folder
(PLAYGROUND / "images").mkdir()
(PLAYGROUND / "images" / "holiday.jpg").write_text("the old photo")

print(f"Created {len(FILES)} empty files and images/holiday.jpg in {PLAYGROUND}/")`,
        },
        why: [
          'A tool that moves files is a tool that can lose files. We practise on fake ones first. This is how real developers work too: test data first, real data later.',
          'Most files are empty because the script only looks at the **name**, never at what is inside.',
          '`Photo.JPG` is there on purpose: capital letters in an extension matter in the next step. The old `images/holiday.jpg` is a trap, and you will fall into it in step 4. That is the point.',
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
          text: py`from pathlib import Path

PLAYGROUND = Path("playground")

KINDS = {
    "images": {".jpg", ".jpeg", ".png", ".gif"},
    "documents": {".pdf", ".docx", ".txt"},
    "archives": {".zip", ".tar", ".gz"},
}


def kind_of(path):
    for kind, extensions in KINDS.items():
        if path.suffix.lower() in extensions:
            return kind
    return "other"


for path in sorted(PLAYGROUND.iterdir()):
    if path.is_file():
        print(f"{path.name:12} -> {kind_of(path)}")`,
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
          'For each file: make the target folder if it does not exist, then move the file into it. Give `shutil.move` the **full** destination path, folder and file name.',
          'Print one line for every move. Run `make_playground.py`, then your script, and look at the playground.',
          'Now the trap: look inside `playground/images/holiday.jpg`. What happened to the old photo?',
        ],
        expected: {
          label: 'terminal',
          text:
            '$ python tidy.py\nmoved Photo.JPG -> images/\nmoved README -> other/\nmoved backup.zip -> archives/\n...\n\n$ ls playground\narchives  documents  images  other\n\n' +
            '$ cat playground/images/holiday.jpg\n                  <- nothing: the old photo is gone (Mac and Linux)\n                     on Windows you get an error: FileExistsError',
        },
        hints: [
          'Make a folder with `target.mkdir(exist_ok=True)`. Moving is `shutil.move(source, destination)`. A path joins with `/`: `folder / "images"`.',
          'Search: "python shutil.move file to folder" and "pathlib mkdir exist_ok".',
        ],
        solution: {
          label: 'tidy.py',
          text: py`import shutil
from pathlib import Path

PLAYGROUND = Path("playground")

KINDS = {
    "images": {".jpg", ".jpeg", ".png", ".gif"},
    "documents": {".pdf", ".docx", ".txt"},
    "archives": {".zip", ".tar", ".gz"},
}


def kind_of(path):
    for kind, extensions in KINDS.items():
        if path.suffix.lower() in extensions:
            return kind
    return "other"


def tidy(folder):
    for path in sorted(folder.iterdir()):
        if not path.is_file():
            continue
        target = folder / kind_of(path)
        target.mkdir(exist_ok=True)
        shutil.move(str(path), str(target / path.name))
        print(f"moved {path.name} -> {target.name}/")


tidy(PLAYGROUND)`,
        },
        why: [
          '`if not path.is_file(): continue` skips the folders we just created. Without it, a second run would try to move `images` into `images`.',
          '`exist_ok=True` means "make the folder, and do not complain if it is already there".',
          'The old photo is gone, and nothing warned you. A script that silently destroys data is worse than no script. The next step fixes it.',
          'Run `make_playground.py` before each test. Moved files stay moved, so you reset the playground to try again.',
        ],
      },
      {
        title: 'Never overwrite a file',
        goal: 'If a file with that name is already there, the new one gets another name, like `holiday_1.jpg`.',
        task: [
          'Write a function `free_path(path)`. If nothing exists at `path`, return it. Otherwise try `name_1.ext`, then `name_2.ext`, until you find a free one.',
          'Use it in `tidy`, and print the **real** new name.',
          'Reset the playground, run the script and check: the old photo must still say `the old photo`, and the new one is `holiday_1.jpg`.',
        ],
        expected: {
          label: 'terminal',
          text: '$ python tidy.py\n...\nmoved holiday.jpg -> images/holiday_1.jpg\n...\n\n$ cat playground/images/holiday.jpg\nthe old photo',
        },
        hints: [
          'A `Path` has `.stem` (the name without the extension), `.suffix` and `.with_name(...)`. A `while True:` loop with a counter, and `.exists()` to test, does the job.',
          'Search: "python pathlib stem suffix with_name" and "python generate unique filename if exists".',
        ],
        solution: {
          label: 'tidy.py (the new function and the changed lines)',
          text: py`def free_path(path):
    """The path itself if it is free, otherwise name_1.ext, name_2.ext, ..."""
    if not path.exists():
        return path
    number = 1
    while True:
        candidate = path.with_name(f"{path.stem}_{number}{path.suffix}")
        if not candidate.exists():
            return candidate
        number += 1


def tidy(folder):
    for path in sorted(folder.iterdir()):
        if not path.is_file():
            continue
        target = folder / kind_of(path)
        target.mkdir(exist_ok=True)
        destination = free_path(target / path.name)
        shutil.move(str(path), str(destination))
        print(f"moved {path.name} -> {target.name}/{destination.name}")`,
        },
        why: [
          'Never destroy what you did not create. Every tool that touches other people\'s files has a rule like this. It is also the first question a good reviewer asks: "what if it already exists?"',
          '`free_path` has one job and a clear name, so we can test it alone later. That is the "keep functions small" lesson at work.',
          'It checks the file name, not what is inside, so two different photos with the same name are both kept.',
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
          text: '$ python tidy.py\nwould move Photo.JPG -> images/Photo.JPG\nwould move README -> other/README\n...\n\n$ ls playground\nPhoto.JPG  README  backup.zip  cv.pdf ...   <- nothing moved',
        },
        hints: [
          'An `if dry_run:` with a `continue` inside it, placed before the `mkdir` and the `move`, is enough.',
          'Search: "dry run mode script what is it" if the idea is new. The code is only an if.',
        ],
        solution: {
          label: 'tidy.py (the changed function)',
          text: py`def tidy(folder, dry_run=True):
    for path in sorted(folder.iterdir()):
        if not path.is_file():
            continue
        target = folder / kind_of(path)
        destination = free_path(target / path.name)
        if dry_run:
            print(f"would move {path.name} -> {target.name}/{destination.name}")
            continue
        target.mkdir(exist_ok=True)
        shutil.move(str(path), str(destination))
        print(f"moved {path.name} -> {target.name}/{destination.name}")


tidy(PLAYGROUND, dry_run=True)`,
        },
        why: [
          'A dry run is the seat belt of every script that changes things. Real tools have it too: `git clean -n`, `rsync --dry-run`.',
          '`dry_run=True` is the default on purpose. If you forget the argument, the script does the safe thing.',
          'The dry run even shows `holiday_1.jpg`, because it asks `free_path` too. What you preview is what you get.',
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
          text: '2026-12-07 19:11:54  would move Photo.JPG -> images/Photo.JPG\n2026-12-07 19:11:54  would move README -> other/README\n...',
        },
        hints: [
          'Open a file for adding with `open("tidy.log", "a")` (the `a` is for append). `datetime.now()` gives the time, and an f-string can format it: `f"{datetime.now():%Y-%m-%d %H:%M:%S}"`.',
          'Search: "python append line to file with timestamp".',
        ],
        solution: {
          label: 'tidy.py (the new function)',
          text: py`from datetime import datetime

LOG_FILE = Path("tidy.log")


def say(message):
    print(message)
    with LOG_FILE.open("a", encoding="utf-8") as log:
        log.write(f"{datetime.now():%Y-%m-%d %H:%M:%S}  {message}\n")`,
        },
        why: [
          'If something goes wrong tomorrow, the log tells you what the script did. A script without a log is a script you cannot trust.',
          '`with ... as log` closes the file for you, even if an error happens in the middle.',
          'One `say` function means there is one place to change if you later want to log differently.',
        ],
      },
      {
        title: 'Move the rules to a file',
        goal: 'The kinds and their extensions live in `config.json`, and a mistake in that file gives a clear message, not a wall of red text.',
        task: [
          'Create `config.json` with the same kinds as your dictionary. JSON has no sets, so use lists.',
          'Write `load_kinds()` that reads the file and returns the dictionary, with every list turned back into a set. Delete the old `KINDS` dictionary.',
          'Break the file on purpose: leave a comma at the end of a list, delete the file, write `"jpg"` without the dot. Each time the script should stop with **one** clear message.',
        ],
        expected: {
          label: 'terminal',
          text: '$ python tidy.py        # a comma too many in config.json\nconfig.json is not valid JSON (line 1): Illegal trailing comma before end of array\n\n$ python tidy.py        # "jpg" without a dot\nconfig.json: "jpg" in "images" must start with a dot, like ".jpg"',
        },
        hints: [
          'Use the `json` module: `json.load(file)` gives you a dictionary, and it raises `json.JSONDecodeError` when the file is broken. Wrap the reading in `try` / `except`, and stop with `sys.exit("message")`.',
          'Search: "python read json file into dictionary" and "python try except json.JSONDecodeError".',
        ],
        solution: {
          label: 'config.json and tidy.py (the new part)',
          text: py`# config.json
{
  "images": [".jpg", ".jpeg", ".png", ".gif"],
  "documents": [".pdf", ".docx", ".txt"],
  "archives": [".zip", ".tar", ".gz"]
}

# tidy.py
import json
import sys

CONFIG_FILE = Path("config.json")


def load_kinds():
    try:
        with CONFIG_FILE.open(encoding="utf-8") as file:
            data = json.load(file)
    except FileNotFoundError:
        sys.exit(f"Config file not found: {CONFIG_FILE}")
    except json.JSONDecodeError as error:
        sys.exit(f"{CONFIG_FILE} is not valid JSON (line {error.lineno}): {error.msg}")

    for kind, extensions in data.items():
        for extension in extensions:
            if not extension.startswith("."):
                sys.exit(f'{CONFIG_FILE}: "{extension}" in "{kind}" must start with a dot, like ".jpg"')
    return {kind: set(extensions) for kind, extensions in data.items()}


KINDS = load_kinds()`,
        },
        why: [
          'Rules that change often belong in data, not in code. Someone who does not know Python can still edit a JSON file.',
          'People will make mistakes in a file they edit by hand. A good tool says **what** is wrong and **where**. A traceback of twenty lines helps nobody.',
          'This is the clean-coding idea again: the code says **how**, the config says **what**.',
        ],
      },
      {
        title: 'Run it from the terminal',
        goal: 'A real command: `python tidy.py some-folder --dry-run`, with a summary at the end.',
        task: [
          'Use `argparse` to read the folder to tidy and an optional `--dry-run` flag.',
          'Make `tidy` return the list of moves, as pairs `(source, destination)`.',
          'Put the starting code in a function `main()` and call it only when the file is run directly. At the end print a summary: how many files, and how many had to be renamed.',
          'If the folder does not exist, stop with a clear message. Try `python tidy.py -h`.',
        ],
        expected: {
          label: 'terminal',
          text: '$ python tidy.py playground --dry-run\nwould move Photo.JPG -> images/Photo.JPG\n...\nDry run: 9 files would move, 1 would be renamed.\n\n$ python tidy.py nofolder\nusage: tidy.py [-h] [--dry-run] folder\ntidy.py: error: nofolder is not a folder',
        },
        hints: [
          'Read the `argparse` documentation example: `add_argument("folder", type=Path)` and `add_argument("--dry-run", action="store_true")`. `parser.error("...")` stops with a message. A name that changed is one where `source.name != destination.name`.',
          'Search: "python argparse positional argument and flag example" and "python if __name__ == __main__ why".',
        ],
        solution: {
          label: 'tidy.py (the end of the file)',
          text: py`import argparse


def tidy(folder, dry_run):
    """Moves every file into the folder of its kind. Returns a list of (source, destination)."""
    moves = []
    for path in sorted(folder.iterdir()):
        if not path.is_file():
            continue
        target = folder / kind_of(path)
        destination = free_path(target / path.name)
        if dry_run:
            say(f"would move {path.name} -> {target.name}/{destination.name}")
        else:
            target.mkdir(exist_ok=True)
            shutil.move(str(path), str(destination))
            say(f"moved {path.name} -> {target.name}/{destination.name}")
        moves.append((path, destination))
    return moves


def main():
    parser = argparse.ArgumentParser(description="Sort the files of a folder into folders by type.")
    parser.add_argument("folder", type=Path, help="the folder to tidy")
    parser.add_argument("--dry-run", action="store_true", help="only show what would happen")
    args = parser.parse_args()

    if not args.folder.is_dir():
        parser.error(f"{args.folder} is not a folder")

    moves = tidy(args.folder, args.dry_run)
    renamed = sum(1 for source, destination in moves if source.name != destination.name)
    if args.dry_run:
        say(f"Dry run: {len(moves)} files would move, {renamed} would be renamed.")
    else:
        say(f"Done: {len(moves)} files moved, {renamed} renamed so nothing was overwritten.")


if __name__ == "__main__":
    main()`,
        },
        why: [
          'Until now the folder was written inside the script. Now it is an **input**, so the same script works on any folder.',
          '`--dry-run` is a flag: present means true, absent means false. The script is now safe by default **and** easy to try.',
          'The summary answers the question you have after every run: "so what happened?"',
          '`if __name__ == "__main__"` means "run this only when the file is started directly", so other scripts (and tests) can import the functions without running them.',
        ],
      },
      {
        title: 'Share it',
        goal: 'The project is on GitHub with a README that someone else can follow.',
        task: [
          'Write `README.md`: what the script does, how to run it, and an example of the output.',
          'Add a `.gitignore` for `.venv/`, `playground/`, `tidy.log` and `__pycache__/`.',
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
          text: '# tidy\n\nSorts the files of a folder into folders by type. It never overwrites a file.\n\n## Use\n\n```\npython tidy.py ~/Downloads --dry-run   # only show what would happen\npython tidy.py ~/Downloads             # do it\n```\n\n' +
            'The rules are in `config.json`. Every move is written to `tidy.log`.\n\n## Example\n\n```\nwould move holiday.jpg -> images/holiday_1.jpg\nwould move cv.pdf -> documents/cv.pdf\nDry run: 9 files would move, 1 would be renamed.\n```',
        },
        why: [
          'The README is the front door. Without it, nobody knows what the project does, even if the code is great.',
          'The `.gitignore` keeps the environment, the test files and the log out of the history. They are not part of the project.',
          'Small commits with clear messages are what a recruiter or a teammate reads first. The history is the story of your project.',
        ],
      },
      {
        bonus: true,
        title: 'Bonus: add automatic tests',
        goal: 'One command that checks the important parts of your script, so you can change it without fear.',
        task: [
          'Create `test_tidy.py` with the `unittest` module (it comes with Python, nothing to install).',
          'Test `kind_of` with a known extension, with capital letters (`.JPG`) and with an unknown one.',
          'Test `free_path` when the name is free and when it is taken.',
          'Test `tidy` on a **temporary** folder: a file goes to the right folder, a dry run changes nothing, and an old file is never overwritten.',
          'Run them with `python -m unittest`.',
        ],
        expected: {
          label: 'terminal',
          text: '$ python -m unittest\n........\n----------------------------------------------------------------------\nRan 8 tests in 0.006s\n\nOK',
        },
        hints: [
          'A test is a method that starts with `test_` inside a class that extends `unittest.TestCase`. `self.assertEqual(a, b)` and `self.assertTrue(x)` do the checking. `tempfile.TemporaryDirectory()` gives a folder that is deleted afterwards.',
          'Search: "python unittest example assertEqual" and "python tempfile TemporaryDirectory with".',
        ],
        solution: {
          label: 'test_tidy.py',
          text: py`import tempfile
import unittest
from pathlib import Path

from tidy import free_path, kind_of, tidy


class KindOfTest(unittest.TestCase):
    def test_known_extension(self):
        self.assertEqual(kind_of(Path("holiday.jpg")), "images")

    def test_capital_letters_count_the_same(self):
        self.assertEqual(kind_of(Path("Photo.JPG")), "images")

    def test_unknown_extension_is_other(self):
        self.assertEqual(kind_of(Path("song.mp3")), "other")


class FreePathTest(unittest.TestCase):
    def test_a_free_name_stays(self):
        with tempfile.TemporaryDirectory() as folder:
            path = Path(folder) / "a.jpg"
            self.assertEqual(free_path(path), path)

    def test_a_taken_name_gets_a_number(self):
        with tempfile.TemporaryDirectory() as folder:
            path = Path(folder) / "a.jpg"
            path.touch()
            self.assertEqual(free_path(path).name, "a_1.jpg")


class TidyTest(unittest.TestCase):
    def test_a_file_goes_to_the_folder_of_its_kind(self):
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            (root / "a.jpg").touch()
            tidy(root, dry_run=False)
            self.assertTrue((root / "images" / "a.jpg").exists())

    def test_a_dry_run_changes_nothing(self):
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            (root / "a.jpg").touch()
            tidy(root, dry_run=True)
            self.assertTrue((root / "a.jpg").exists())
            self.assertFalse((root / "images").exists())

    def test_an_old_file_is_never_overwritten(self):
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            (root / "images").mkdir()
            (root / "images" / "a.jpg").write_text("old")
            (root / "a.jpg").write_text("new")
            tidy(root, dry_run=False)
            self.assertEqual((root / "images" / "a.jpg").read_text(), "old")
            self.assertEqual((root / "images" / "a_1.jpg").read_text(), "new")


if __name__ == "__main__":
    unittest.main()`,
        },
        why: [
          'A test is a question you ask the code, and the computer answers it in a blink. After a change you run them all and know in a second if you broke something.',
          'The tests use a **temporary** folder, so they never touch your real files or your playground.',
          'The last test is the one for the bug from step 4. Once a bug has a test, it cannot come back unnoticed.',
          'It works because `tidy.py` only starts `main()` when run directly. Importing it from the test does not run anything.',
        ],
      },
      {
        bonus: true,
        title: 'Bonus: undo the last run',
        goal: 'You sorted the wrong folder? `python tidy.py --undo` puts everything back.',
        task: [
          'After a real run, save the list of moves to `last_run.json`: where each file came from and where it went.',
          'Add a `--undo` flag. It reads the file, moves every file back **in reverse order**, and removes `last_run.json`.',
          'If there is nothing to undo, say so and stop. The folder argument is not needed with `--undo`, so make it optional.',
          'Try it: run the script, then `--undo`, and compare the playground with the beginning.',
        ],
        expected: {
          label: 'terminal',
          text: '$ python tidy.py playground\nDone: 9 files moved, 1 renamed so nothing was overwritten.\n\n$ python tidy.py --undo\nmoved back README\nmoved back Photo.JPG\n...\n\n$ python tidy.py --undo\nNothing to undo.',
        },
        hints: [
          'Paths are not JSON, so save them as strings: `str(path)`. `json.dumps(data, indent=2)` makes the text and `Path.write_text` saves it. `reversed(moves)` walks the list from the end. For an optional positional argument look at `nargs="?"`.',
          'Search: "python write list of dicts to json file" and "argparse optional positional argument nargs".',
        ],
        solution: {
          label: 'tidy.py (what is new)',
          text: py`HISTORY_FILE = Path("last_run.json")


def save_history(moves):
    data = [{"from": str(source), "to": str(destination)} for source, destination in moves]
    HISTORY_FILE.write_text(json.dumps(data, indent=2), encoding="utf-8")


def undo():
    if not HISTORY_FILE.exists():
        sys.exit("Nothing to undo.")
    moves = json.loads(HISTORY_FILE.read_text(encoding="utf-8"))
    for move in reversed(moves):
        shutil.move(move["to"], move["from"])
        say(f"moved back {Path(move['to']).name}")
    HISTORY_FILE.unlink()


# in main():
parser.add_argument("folder", type=Path, nargs="?", help="the folder to tidy")
parser.add_argument("--undo", action="store_true", help="put back the files of the last run")
args = parser.parse_args()

if args.undo:
    return undo()
if args.folder is None or not args.folder.is_dir():
    parser.error("give me a folder to tidy")

# ... and after a real run, before the summary:
save_history(moves)`,
        },
        why: [
          'A real undo needs a **record** of what happened. You cannot reverse what you did not write down. Databases and editors do the same.',
          'Reverse order matters: if two steps touched the same place, you must undo the last one first.',
          'Try to break it: what if you move a file by hand between the run and the undo? Deciding what the script should do then is the next challenge.',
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
