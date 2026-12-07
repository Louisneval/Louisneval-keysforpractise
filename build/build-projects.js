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
    - A project can have `before`: what the learner should know already, with a small example.
    - A step has:
        title     short name of the step
        goal      what we will have at the end of the step
        example   (optional) a small working example to run first: { intro, label, text, lines }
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
    summary: 'A Python script that puts the files of a messy folder into folders by type, and never loses one.',
    language: 'Python',
    minutes: 180,
    needs: ['Python 3.10 or newer', 'A terminal', 'A code editor, like VS Code', 'Git and a GitHub account (for the last step)'],
    result: [
      'You run `python tidy.py ~/Downloads --dry-run` and it shows what it would do.',
      'Without `--dry-run` it moves every file into `images`, `documents`, `archives` or `other`.',
      'It never overwrites a file, it writes a log, and the rules live in a file you can edit.',
      'Bonus: automatic tests, and an undo for the last run.',
    ],
    before: {
      heading: 'Know this before you start',
      intro:
        'You do not need to be good at Python. But you should have seen these few things. If this code looks strange, first spend an hour on a free "Python for beginners" tutorial.',
      label: 'basics.py',
      text: py`name = "Anna"                  # a variable: a name for a value
files = ["a.jpg", "b.png"]    # a list of values

for file in files:            # do something for each item in the list
    print(name, file)


def shout(text):              # a function: a piece of code with a name
    return text.upper()


if name == "Anna":            # do something only if it is true
    print(shout("hello"))`,
      lines: ['This prints `Anna a.jpg`, `Anna b.png` and `HELLO`.'],
    },
    steps: [
      {
        title: 'Create the project',
        goal: 'A project folder with its own Python environment, and a script that runs.',
        example: {
          intro: 'These commands make the project folder and a private box for its Python packages.',
          label: 'terminal',
          text: py`mkdir tidy-project            # make a new folder
cd tidy-project               # go into it

python3 -m venv .venv         # make a private box for this project
source .venv/bin/activate     # turn it on (Mac and Linux)
.venv\Scripts\activate        # turn it on (Windows)`,
          lines: [
            '`.venv` is a private box for this project\'s Python packages. When it is on, you see `(.venv)` at the start of the line.',
            'On Windows you may need to write `python` instead of `python3`.',
          ],
        },
        task: [
          'Do the commands above.',
          'In your editor, open the folder `tidy-project` and make a file `tidy.py`.',
          'Write one line in it: `print("Hello from tidy")`.',
          'Run it in the terminal: `python tidy.py`.',
        ],
        expected: { label: 'terminal', text: '$ python tidy.py\nHello from tidy' },
        hints: [
          'If `python3` does not work, try `python`. If the activate command fails on Windows, try it in a normal Command Prompt.',
          'Search: "python create virtual environment venv activate windows" (or macos).',
        ],
        solution: { label: 'tidy.py', text: 'print("Hello from tidy")' },
        why: [
          '`tidy.py` is the whole script. A first run that prints one line proves that Python, the folder and the editor all work, before anything gets difficult.',
          'Two projects can use different packages without fighting, because each has its own `.venv`.',
        ],
      },
      {
        title: 'Make one folder and one file',
        goal: 'A script that creates a folder and an empty file inside it.',
        example: {
          intro: 'This code makes a folder and one empty file inside it.',
          label: 'make_playground.py',
          text: py`from pathlib import Path

folder = Path("playground")
folder.mkdir()
(folder / "holiday.jpg").touch()`,
          lines: [
            '`Path("playground")` is a path to a folder called `playground`. It does not make the folder yet.',
            '`folder.mkdir()` makes the folder.',
            '`folder / "holiday.jpg"` is the file `holiday.jpg` inside the folder.',
            '`.touch()` makes that file. It is empty.',
          ],
        },
        task: [
          'Create `make_playground.py` with the code above and run it: `python make_playground.py`.',
          'Look in your project folder. There is a new folder `playground` with one file in it.',
          'Run the script a second time. You get an error. That is fine, we fix it in the next step.',
          'Delete the `playground` folder by hand. Change `holiday.jpg` in the code to `logo.png` and run it again.',
        ],
        expected: { label: 'terminal', text: '$ python make_playground.py\n$ ls playground\nlogo.png' },
        hints: [
          'The error says `FileExistsError`. It means: "the folder is already there". Delete the folder and run again.',
          'Search: "python pathlib mkdir touch example". On the web you will see other code for the same job, for example `os.mkdir` or `open(name, "w")`. That is normal. If it works, it is fine. Pick one way and stay with it.',
        ],
        solution: {
          label: 'make_playground.py',
          text: py`from pathlib import Path

folder = Path("playground")
folder.mkdir()
(folder / "logo.png").touch()`,
        },
        why: [
          'Instead of making files by hand, we let Python do it. Later this means we can make the same test folder again in one second.',
          'Python has many ways to make a file. This one, `pathlib`, is the newer and cleaner way.',
        ],
      },
      {
        title: 'Make the whole playground',
        goal: 'One script that makes a fresh `playground` with nine files and an old photo, every time you run it.',
        example: {
          intro: 'Here are the two new ideas: delete the old folder first, and make many files in a loop.',
          label: 'example',
          text: py`import shutil
from pathlib import Path

folder = Path("playground")

if folder.exists():
    shutil.rmtree(folder)  # delete the old folder and everything inside
folder.mkdir()

for name in ["holiday.jpg", "logo.png", "cv.pdf"]:
    (folder / name).touch()

(folder / "note.txt").write_text("hello")  # a file with some text inside`,
          lines: [
            '`if folder.exists():` is true only when the folder is already there. Then `shutil.rmtree` deletes it.',
            '`for name in [...]:` runs the next line once for each name in the list.',
            '`.write_text("hello")` makes a file with the text `hello` inside.',
          ],
        },
        task: [
          'Change `make_playground.py` so it makes nine **empty** files: `holiday.jpg`, `logo.png`, `cv.pdf`, `notes.txt`, `report.docx`, `backup.zip`, `song.mp3`, `README` and `Photo.JPG`.',
          'Also make a folder `playground/images`. Put one file in it: `holiday.jpg` with the text `the old photo` inside. We will need it later.',
          'At the end print a message, like in "What you should see".',
          'Run the script twice. It should work both times.',
        ],
        expected: { label: 'terminal', text: '$ python make_playground.py\nCreated 9 empty files and images/holiday.jpg in playground/' },
        hints: [
          'Put the nine names in a list, and use a `for` loop like in the example. For the old photo use `mkdir()` and `write_text()`.',
          'Search: "python delete folder with contents shutil" and "python write text to file pathlib".',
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
          'A tool that moves files can lose files. We practise on fake ones first. Real developers do the same: test data first, real data later.',
          'Most files are empty because our script only looks at the **name**, never at what is inside.',
          '`Photo.JPG` has capital letters on purpose: they matter in the next step. The old `images/holiday.jpg` is a trap. You will fall into it in step 5, and that is the point.',
        ],
      },
      {
        title: 'Sort the files by type',
        goal: 'The script lists every file in the playground and says which kind it is.',
        example: {
          intro: 'A path can tell you its name and its ending. A small function can use that to decide the kind.',
          label: 'example',
          text: py`from pathlib import Path

path = Path("playground/holiday.jpg")

print(path.name)    # holiday.jpg
print(path.suffix)  # .jpg
print(path.suffix.lower() in {".jpg", ".png"})  # True


def kind_of(path):
    if path.suffix.lower() in {".jpg", ".png"}:
        return "images"
    return "other"


print(kind_of(path))  # images`,
          lines: [
            '`.name` is the file name and `.suffix` is the end of it, like `.jpg`.',
            '`.lower()` makes the letters small, so `.JPG` and `.jpg` count the same.',
            '`{".jpg", ".png"}` is a set: a group of values. `in` asks "is it one of these?".',
            'A function with `return` gives back an answer. Here the answer is the kind.',
          ],
        },
        task: [
          'Try the example first: save it in a file `example.py` and run it.',
          'Make a new `tidy.py` (the old one with `print` can go).',
          'Make a dictionary `KINDS` with the kinds `images` (`.jpg`, `.jpeg`, `.png`, `.gif`), `documents` (`.pdf`, `.docx`, `.txt`) and `archives` (`.zip`, `.tar`, `.gz`).',
          'Write `kind_of(path)`. It returns the kind of a file, or `"other"` if it is not in the dictionary.',
          'Loop over the files in `playground` and print one line for each: the name and its kind. Only files, not folders.',
        ],
        expected: {
          label: 'terminal',
          text: '$ python tidy.py\nPhoto.JPG    -> images\nREADME       -> other\nbackup.zip   -> archives\ncv.pdf       -> documents\nholiday.jpg  -> images\n...',
        },
        hints: [
          'A `Path` has `.iterdir()` to list a folder, `.is_file()` to tell a file from a folder, and `.suffix`. A `for` loop over a dictionary with `.items()` gives you the kind and its extensions together.',
          'Search: "python pathlib iterdir is_file" and "python loop over dictionary items".',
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
          'Everything unknown goes to `"other"`. The function always has an answer, so the rest of the script never needs to ask "what if there is no kind?".',
        ],
      },
      {
        title: 'Move the files',
        goal: 'Each file ends up in a folder named after its kind.',
        example: {
          intro: 'This moves one file, `cv.pdf`, into a folder `documents`.',
          label: 'example',
          text: py`import shutil
from pathlib import Path

target = Path("playground/documents")
target.mkdir(exist_ok=True)
shutil.move("playground/cv.pdf", target / "cv.pdf")`,
          lines: [
            '`target.mkdir(exist_ok=True)` makes the folder, and does not complain if it is already there.',
            '`shutil.move(from, to)` moves a file. Give it the **full** new path: the folder and the file name.',
          ],
        },
        task: [
          'Put the loop into a function `tidy(folder)`.',
          'For each file: find its kind, make the folder of that kind, and move the file in with `shutil.move`.',
          'Print one line for every move, like in "What you should see".',
          'Run `make_playground.py`, then `tidy.py`, and look at the playground.',
          'Now look inside `playground/images/holiday.jpg`. What happened to the old photo?',
        ],
        expected: {
          label: 'terminal',
          text:
            '$ python tidy.py\nmoved Photo.JPG -> images/\nmoved README -> other/\nmoved backup.zip -> archives/\n...\n\n$ ls playground\narchives  documents  images  other\n\n' +
            '$ cat playground/images/holiday.jpg\n                  <- nothing: the old photo is gone (Mac and Linux)\n                     on Windows you get an error: FileExistsError',
        },
        hints: [
          'Inside the loop you need the same three things as in the example: the target folder (`folder / kind_of(path)`), `mkdir`, and `shutil.move`. Skip folders with `if not path.is_file(): continue`.',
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
          '`if not path.is_file(): continue` skips the folders we just made. Without it, a second run would try to move `images` into `images`.',
          'The old photo is gone and nothing warned you. A script that silently destroys data is worse than no script. The next step fixes it.',
          'Moved files stay moved, so run `make_playground.py` before each test.',
        ],
      },
      {
        title: 'Never overwrite a file',
        goal: 'If a file with that name is already there, the new one gets another name, like `holiday_1.jpg`.',
        example: {
          intro: 'A path can give you the pieces of its name. With them you can build a new name.',
          label: 'example',
          text: py`from pathlib import Path

path = Path("playground/images/holiday.jpg")

print(path.stem)       # holiday
print(path.suffix)     # .jpg
print(path.exists())   # True if the file is there, otherwise False
print(path.with_name(f"{path.stem}_1{path.suffix}"))  # playground/images/holiday_1.jpg`,
          lines: [
            '`.stem` is the name without the end. `.suffix` is the end.',
            '`.exists()` tells you if something is already there.',
            '`.with_name(...)` makes a new path with a different file name.',
          ],
        },
        task: [
          'Try the example first: save it as `example.py` and run it.',
          'Write a function `free_path(path)`. If nothing exists at `path`, return it.',
          'If it exists, try `name_1.ext`, then `name_2.ext`, and so on, until one is free. Return that one. (A `while True:` loop with a counter works.)',
          'Use it in `tidy`: ask `free_path` for the destination, move the file there, and print the **real** new name.',
          'Reset the playground and run the script. The old photo must still say `the old photo`. The new one is `holiday_1.jpg`.',
        ],
        expected: {
          label: 'terminal',
          text: '$ python tidy.py\n...\nmoved holiday.jpg -> images/holiday_1.jpg\n...\n\n$ cat playground/images/holiday.jpg\nthe old photo',
        },
        hints: [
          'Start the counter at `1`. In the loop: build the candidate name like in the example, return it if it does not exist, otherwise add `1` to the counter.',
          'Search: "python generate unique filename if file exists".',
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
        ],
      },
      {
        title: 'Add a safe mode',
        goal: 'A dry run that only says what would happen, and changes nothing.',
        example: {
          intro: 'An `if` chooses between two things.',
          label: 'example',
          text: py`dry_run = True

if dry_run:
    print("would do it")
else:
    print("doing it")`,
          lines: ['`if` runs the first part when the value is `True`, and the part after `else` when it is `False`.'],
        },
        task: [
          'Try the example first: run it, then change `True` to `False` and run it again.',
          'Give `tidy` a second argument `dry_run`.',
          'When it is true, print `would move ...` and do **not** touch the files. Do not even make the folders.',
          'Run it as a dry run first. Check that the playground did not change. Then run it for real.',
        ],
        expected: {
          label: 'terminal',
          text: '$ python tidy.py\nwould move Photo.JPG -> images/Photo.JPG\nwould move README -> other/README\n...\n\n$ ls playground\nPhoto.JPG  README  backup.zip  cv.pdf ...   <- nothing moved',
        },
        hints: [
          'An `if dry_run:` with a `continue` inside it, put before the `mkdir` and the `move`, is enough.',
          'Search: "dry run mode script what is it" if the idea is new. The code itself is only an if.',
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
          'The dry run shows `holiday_1.jpg` too, because it asks `free_path`. What you preview is what you get.',
        ],
      },
      {
        title: 'Keep a log',
        goal: 'Every line the script prints is also saved in `tidy.log`, with the time.',
        example: {
          intro: 'This adds one line to a file.',
          label: 'example',
          text: py`from datetime import datetime

with open("hello.log", "a") as log:
    log.write(f"{datetime.now():%H:%M:%S}  hello\n")`,
          lines: [
            '`"a"` means "append": add to the end of the file and keep what is already there.',
            '`datetime.now()` is the time right now. `%H:%M:%S` is how to write it: hours, minutes, seconds.',
            '`\\n` ends the line.',
            '`with ... as log` closes the file for you when it is done.',
          ],
        },
        task: [
          'Try the example first: run it twice, then open `hello.log`.',
          'Write a function `say(message)`. It prints the message **and** adds it to `tidy.log` with the date and time (`%Y-%m-%d %H:%M:%S`).',
          'Use `say` instead of `print` in `tidy`.',
          'Run the script twice and open `tidy.log`.',
        ],
        expected: {
          label: 'tidy.log',
          text: '2026-12-07 19:11:54  would move Photo.JPG -> images/Photo.JPG\n2026-12-07 19:11:54  would move README -> other/README\n...',
        },
        hints: [
          'Use the example, but with the file name `tidy.log` and the message instead of `hello`. Do not forget `print(message)`.',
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
          'One `say` function means there is one place to change if you later want to log differently.',
        ],
      },
      {
        title: 'Move the rules to a file',
        goal: 'The kinds and their extensions live in `config.json`. A mistake in that file gives one clear message, not a wall of red text.',
        example: {
          intro: 'JSON is text that Python can read. See how it turns into a dictionary, and what happens when the text is broken.',
          label: 'example',
          text: py`import json

data = json.loads('{"images": [".jpg", ".png"]}')
print(data["images"])  # ['.jpg', '.png']

try:
    json.loads('{"images": [".jpg",]}')
except json.JSONDecodeError:
    print("that is not valid JSON")`,
          lines: [
            '`json.loads(text)` turns JSON text into a dictionary. For a file you use `json.load(file)`.',
            'The second text has a comma too many, so Python raises an error.',
            '`try` / `except` catches the error, so we can show our own message.',
          ],
        },
        task: [
          'Create `config.json` with the same kinds as your dictionary. JSON has no sets, so use lists.',
          'Write `load_kinds()`. It reads the file and returns the dictionary, with every list turned back into a set. Delete the old `KINDS` dictionary.',
          'Break the file on purpose: a comma at the end of a list, no file at all, `"jpg"` without the dot. Each time the script should stop with **one** clear message. (`sys.exit("message")` stops the script with a message.)',
        ],
        expected: {
          label: 'terminal',
          text: '$ python tidy.py        # a comma too many in config.json\nconfig.json is not valid JSON (line 1): Illegal trailing comma before end of array\n\n$ python tidy.py        # "jpg" without a dot\nconfig.json: "jpg" in "images" must start with a dot, like ".jpg"',
        },
        hints: [
          'Open the file with `CONFIG_FILE.open(encoding="utf-8")` and use `json.load(file)` inside a `try`. Catch `FileNotFoundError` and `json.JSONDecodeError`. The error has `.lineno` and `.msg`.',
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
          'People make mistakes in a file they edit by hand. A good tool says **what** is wrong and **where**. A traceback of twenty lines helps nobody.',
          'The code says **how**, the config says **what**.',
        ],
      },
      {
        title: 'Run it from the terminal',
        goal: 'A real command: `python tidy.py some-folder --dry-run`, with a summary at the end.',
        example: {
          intro: 'This script reads a name and a flag from the terminal.',
          label: 'hello.py',
          text: py`import argparse

parser = argparse.ArgumentParser()
parser.add_argument("name")
parser.add_argument("--loud", action="store_true")
args = parser.parse_args()

print(args.name.upper() if args.loud else args.name)`,
          lines: [
            '`add_argument("name")` is a value the user must give. `args.name` is what they typed.',
            '`--loud` is a flag. If it is there, `args.loud` is `True`. If not, `False`.',
            'Try `python hello.py -h`. You get a help text for free.',
          ],
        },
        task: [
          'Try the example first: save it as `hello.py`, run `python hello.py Anna`, then `python hello.py Anna --loud`.',
          'Use `argparse` to read the folder to tidy, and a `--dry-run` flag.',
          'Make `tidy` return the list of moves, as pairs `(source, destination)`.',
          'Put the starting code in a function `main()`, and call it only when the file is run directly (`if __name__ == "__main__":`).',
          'At the end print a summary: how many files, and how many had to be renamed.',
          'If the folder does not exist, stop with a clear message.',
        ],
        expected: {
          label: 'terminal',
          text: '$ python tidy.py playground --dry-run\nwould move Photo.JPG -> images/Photo.JPG\n...\nDry run: 9 files would move, 1 would be renamed.\n\n$ python tidy.py nofolder\nusage: tidy.py [-h] [--dry-run] folder\ntidy.py: error: nofolder is not a folder',
        },
        hints: [
          'Use `type=Path` for the folder, so you get a `Path` and can call `.is_dir()`. `parser.error("...")` stops with a message. A file was renamed when `source.name != destination.name`.',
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
          'The script is safe by default **and** easy to try. The summary answers the question you have after every run: "so what happened?"',
          '`if __name__ == "__main__"` means "run this only when the file is started directly", so other scripts (and tests) can import the functions without running them.',
        ],
      },
      {
        title: 'Share it',
        goal: 'The project is on GitHub with a README that someone else can follow.',
        task: [
          'Write `README.md`: what the script does, how to run it, and an example of the output.',
          'Add a `.gitignore` file. Write in it the names of things git should skip: `.venv/`, `playground/`, `tidy.log` and `__pycache__/`.',
          'Commit in small steps with clean commit messages (see the commit lesson on the Learn page).',
          'Make a new repository on GitHub and push your project to it.',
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
            '# tidy\n\nSorts the files of a folder into folders by type. It never overwrites a file.\n\n## Use\n\n```\npython tidy.py ~/Downloads --dry-run   # only show what would happen\npython tidy.py ~/Downloads             # do it\n```\n\n' +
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
        example: {
          intro: 'A test is a small function that asks the code a question.',
          label: 'test_example.py',
          text: py`import unittest


class MathTest(unittest.TestCase):
    def test_add(self):
        self.assertEqual(1 + 1, 2)


if __name__ == "__main__":
    unittest.main()`,
          lines: [
            '`unittest` comes with Python. Nothing to install.',
            'A test is a method whose name starts with `test_`.',
            '`assertEqual(a, b)` checks that `a` and `b` are the same. If not, the test fails.',
          ],
        },
        task: [
          'Try the example first: save it as `test_example.py` and run `python -m unittest`.',
          'Create `test_tidy.py`. Import what you test: `from tidy import free_path, kind_of, tidy`.',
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
          '`tempfile.TemporaryDirectory()` gives you a folder that is deleted when the `with` block ends. Put files in it, run `tidy`, then check with `.exists()` and `assertTrue`.',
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
          'A test is a question you ask the code, and the computer answers in a blink. After a change you run them all and know in a second if you broke something.',
          'The tests use a **temporary** folder, so they never touch your real files or your playground.',
          'The last test is for the bug from step 5. Once a bug has a test, it cannot come back unnoticed.',
          'It works because `tidy.py` starts `main()` only when run directly. Importing it from the test does not run anything.',
        ],
      },
      {
        bonus: true,
        title: 'Bonus: undo the last run',
        goal: 'You sorted the wrong folder? `python tidy.py --undo` puts everything back.',
        example: {
          intro: 'To undo something, you must write down what you did. This turns a list into text and back.',
          label: 'example',
          text: py`import json

moves = [{"from": "a/x.jpg", "to": "a/images/x.jpg"}]
text = json.dumps(moves, indent=2)   # list -> text
back = json.loads(text)              # text -> list
print(back[0]["to"])                 # a/images/x.jpg`,
          lines: [
            '`json.dumps` makes text from a list. `json.loads` makes the list again.',
            'You can save the text in a file with `Path.write_text(text)` and read it later with `Path.read_text()`.',
          ],
        },
        task: [
          'Try the example first and run it.',
          'After a real run, save the moves in `last_run.json`: where each file came from and where it went. Paths are not JSON, so use `str(path)`.',
          'Add a `--undo` flag. It reads the file, moves every file back **in reverse order** (`reversed(moves)`), and deletes `last_run.json` (`.unlink()`).',
          'If there is nothing to undo, say so and stop. With `--undo` the folder is not needed, so make it optional (`nargs="?"`).',
          'Try it: run the script, then `--undo`, and compare the playground with the beginning.',
        ],
        expected: {
          label: 'terminal',
          text: '$ python tidy.py playground\nDone: 9 files moved, 1 renamed so nothing was overwritten.\n\n$ python tidy.py --undo\nmoved back README\nmoved back Photo.JPG\n...\n\n$ python tidy.py --undo\nNothing to undo.',
        },
        hints: [
          'Make a list of dictionaries like in the example: `{"from": str(source), "to": str(destination)}`. Save it with `write_text`, read it with `json.loads`, and move back with `shutil.move(move["to"], move["from"])`.',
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
