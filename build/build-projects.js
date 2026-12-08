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
        solution  (optional) { label, text } or a list of them: the code at the end of the step, shown last
        why       what the files and ideas are for
        check     (optional) "you are done if" points to tick off
        trouble   (optional) common errors: [{ error, fix }]
        warning   (optional) a warning shown on top of the step (also allowed on a project)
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
    summary: 'Your Downloads folder is a messy bedroom. Build a small robot that tidies it, and never throws anything away.',
    language: 'Python',
    minutes: 210,
    needs: ['Python 3.10 or newer', 'A terminal', 'A code editor, like VS Code', 'Git and a GitHub account (for the last step)'],
    result: [
      'You run `python tidy.py ~/Downloads` and it shows what it would do. With `--apply` it really does it.',
      'Every file goes into `images`, `documents`, `archives` or `other`.',
      'It never overwrites a file, it writes a log, and the rules live in a file you can edit.',
      'Bonus: automatic tests, and an undo for the last run.',
    ],
    warning:
      'While you learn, run the script **only on the `playground` folder**. A script that moves files can lose files. Try a real folder only after step 11, and always start without `--apply`.',
    before: {
      heading: 'Know this before you start',
      intro:
        'You do not need to be good at Python. But you should have seen these few things. If this code looks strange, first spend an hour on a free "Python for beginners" tutorial.',
      label: 'basics.py',
      text: py`name = "Anna"                       # a variable: a name for a value
files = ["a.jpg", "b.png"]          # a list of values
ages = {"Anna": 30, "Ben": 25}      # a dictionary: a value for each key
kinds = {".jpg", ".png"}            # a set: a group of values, no repeats

for file in files:                  # do something for each item in the list
    print(f"{name} has {file}")     # an f-string: {name} is replaced by the value


def shout(text):                    # a function: a piece of code with a name
    return text.upper()


if name == "Anna":                  # do something only if it is true
    print(shout("hello"))

with open("note.txt", "w") as f:    # open a file, and close it when done
    f.write("hi")`,
      lines: [
        'This prints `Anna has a.jpg`, `Anna has b.png`, `HELLO`, and makes a file `note.txt`.',
        'A **dictionary** has a key and a value for each item. A **set** is a group of values without repeats. An **f-string** is text with `{...}` that is filled in with a value. `with` opens a file and closes it for you.',
      ],
    },
    steps: [
      {
        title: 'Check your setup',
        goal: 'You know that Python and Git work on your computer.',
        example: {
          intro: 'These commands print the version of each tool.',
          label: 'terminal',
          text: py`python3 --version     # Mac and Linux
python --version      # Windows (or try: py --version)
git --version`,
          lines: [
            'You need Python 3.10 or newer.',
            'On Windows the command is usually `python` or `py`, not `python3`. If `python3` opens the Microsoft Store, close it and use `python` or `py`.',
            'From now on this guide writes `python`. Use the one that works for you.',
          ],
        },
        task: [
          'Open a terminal and run the commands above.',
          'Check that the Python version is 3.10 or higher.',
          'If a command is not found, install Python from python.org and Git from git-scm.com. Then open a **new** terminal and try again.',
        ],
        expected: { label: 'terminal', text: '$ python3 --version\nPython 3.12.4\n$ git --version\ngit version 2.45.1' },
        check: ['Python is 3.10 or newer', 'Git prints a version'],
        trouble: [
          { error: 'The Microsoft Store opens (Windows)', fix: 'Close it. Use `python` or `py` instead of `python3`, or install Python from python.org.' },
          { error: '`command not found`', fix: 'The program is not installed, or the terminal is old. Install it, then open a new terminal.' },
        ],
        hints: [
          'After an install, close the terminal and open a new one. An old terminal does not see new programs.',
          'Search: "install python windows" or "install python mac".',
        ],
        why: ['Most problems happen before the first line of code. Five minutes here can save an hour later.'],
      },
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
            'On Windows write `python` instead of `python3`.',
          ],
        },
        task: [
          'Do the commands above.',
          'In your editor, open the folder `tidy-project` and make a file `tidy.py`.',
          'Write one line in it: `print("Hello from tidy")`.',
          'Run it in the terminal: `python tidy.py`.',
        ],
        expected: { label: 'terminal', text: '(.venv) $ python tidy.py\nHello from tidy' },
        check: ['The terminal line starts with `(.venv)`', '`python tidy.py` prints `Hello from tidy`'],
        trouble: [
          {
            error: '"running scripts is disabled on this system" (Windows PowerShell)',
            fix: 'Use the **Command Prompt** (cmd) instead of PowerShell. Or, in the same PowerShell window, run `Set-ExecutionPolicy -Scope Process RemoteSigned` and try again.',
          },
        ],
        hints: [
          'If `python3` does not work, try `python`. From now on, run every command in this guide from inside `tidy-project`.',
          'Search: "python create virtual environment venv activate windows" (or macos).',
        ],
        solution: { label: 'tidy.py', text: 'print("Hello from tidy")' },
        why: [
          'Two projects can use different packages without fighting, because each has its own `.venv`.',
          'A first run that prints one line proves that Python, the folder and the editor all work, before anything gets difficult.',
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
        check: ['A folder `playground` with the file `logo.png` in it', 'The second run gave an error, and that was fine'],
        trouble: [{ error: '`FileExistsError`', fix: 'The folder is already there. Delete the `playground` folder and run the script again.' }],
        hints: [
          'Do the steps in order. After the first run, look at the files with your own eyes (the editor sidebar or the file manager).',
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
        ],
      },
      {
        title: 'Make the whole playground',
        goal: 'One script that makes a fresh `playground` with messy files and an old photo, every time you run it.',
        example: {
          intro: 'Here are the new ideas: delete the old folder first, and make many files in a loop.',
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
          'Change `make_playground.py` so it makes eleven **empty** files: `cat_meme.jpg`, `holiday.jpg`, `Photo.JPG`, `logo.png`, `taxes_FINAL_v2.pdf`, `secret_plan.txt`, `report.docx`, `backup.zip`, `song.mp3`, `README` and `.DS_Store`.',
          '(`.DS_Store` is a hidden file. Names that start with a dot are hidden. Macs make them everywhere. We need one to test with.)',
          'Also make a folder `playground/images`. Put one file in it: `holiday.jpg` with the text `the old photo` inside. We will need it later.',
          'At the end print a message, like in "What you should see".',
          'Run the script twice. It should work both times.',
        ],
        expected: { label: 'terminal', text: '$ python make_playground.py\nCreated 11 empty files and images/holiday.jpg in playground/' },
        check: ['The script works twice in a row', '`playground` has 11 files and a folder `images` with the old `holiday.jpg`'],
        hints: [
          'Put the eleven names in a list, and use a `for` loop like in the example. For the old photo use `mkdir()` and `write_text()`.',
          'Search: "python delete folder with contents shutil" and "python write text to file pathlib".',
        ],
        solution: { label: 'make_playground.py', text: py`import shutil
from pathlib import Path

PLAYGROUND = Path("playground")
FILES = [
    "cat_meme.jpg", "holiday.jpg", "Photo.JPG", "logo.png",
    "taxes_FINAL_v2.pdf", "secret_plan.txt", "report.docx",
    "backup.zip", "song.mp3", "README", ".DS_Store",
]

if PLAYGROUND.exists():
    shutil.rmtree(PLAYGROUND)
PLAYGROUND.mkdir()

for name in FILES:
    (PLAYGROUND / name).touch()

# an old photo that is already in the images folder
(PLAYGROUND / "images").mkdir()
(PLAYGROUND / "images" / "holiday.jpg").write_text("the old photo")

print(f"Created {len(FILES)} empty files and images/holiday.jpg in {PLAYGROUND}/")` },
        why: [
          'We practise on fake files first. Real developers do the same: test data first, real data later.',
          '`Photo.JPG` has capital letters on purpose, and the old `images/holiday.jpg` is a trap. You will fall into it in step 6. That is the point.',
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
print(Path("playground/.DS_Store").name.startswith("."))  # True


def kind_of(path):
    if path.suffix.lower() in {".jpg", ".png"}:
        return "images"
    return "other"


print(kind_of(path))  # images`,
          lines: [
            '`.name` is the file name and `.suffix` is the end of it, like `.jpg`.',
            '`.lower()` makes the letters small, so `.JPG` and `.jpg` count the same.',
            '`{".jpg", ".png"}` is a set: a group of values. `in` asks "is it one of these?".',
            '`.startswith(".")` is true for hidden files, like `.DS_Store`.',
            'A function with `return` gives back an answer. Here the answer is the kind.',
          ],
        },
        task: [
          'Try the example first: save it in a file `example.py` and run it.',
          'Make a new `tidy.py` (the old one with `print` can go).',
          'Make a dictionary `KINDS` with the kinds `images` (`.jpg`, `.jpeg`, `.png`, `.gif`), `documents` (`.pdf`, `.docx`, `.txt`) and `archives` (`.zip`, `.tar`, `.gz`).',
          'Write `kind_of(path)`. It returns the kind of a file, or `"other"` if it is not in the dictionary.',
          'Loop over the files in `playground` and print one line for each: the name and its kind. Only files, not folders, and skip hidden files.',
          'Files with no extension, like `README`, go to `other`. That is fine.',
        ],
        expected: {
          label: 'terminal',
          text: '$ python make_playground.py\n$ python tidy.py\nPhoto.JPG            -> images\nREADME               -> other\nbackup.zip           -> archives\ncat_meme.jpg         -> images\nholiday.jpg          -> images\nlogo.png             -> images\nreport.docx          -> documents\nsecret_plan.txt      -> documents\nsong.mp3             -> other\ntaxes_FINAL_v2.pdf   -> documents',
        },
        check: ['Ten lines, one for each file', '`Photo.JPG` is `images`, `README` is `other`', '`.DS_Store` is not in the list'],
        hints: [
          'A `Path` has `.iterdir()` to list a folder, `.is_file()` to tell a file from a folder, and `.suffix`. A `for` loop over a dictionary with `.items()` gives you the kind and its extensions together.',
          'Search: "python pathlib iterdir is_file" and "python loop over dictionary items".',
        ],
        solution: { label: 'tidy.py (the whole file at this step)', text: py`from pathlib import Path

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
    if path.is_file() and not path.name.startswith("."):
        print(f"{path.name:20} -> {kind_of(path)}")` },
        why: [
          'The rules are **data** (the dictionary) and the decision is a small **function**. Later we move the data into a file without touching the function. That is the clean-coding habit from the Learn page.',
          'Everything unknown goes to `"other"`, so the function always has an answer.',
        ],
      },
      {
        title: 'Move the files',
        goal: 'Each file ends up in a folder named after its kind.',
        warning: 'Run this only on `playground`. This version can **destroy a file without any warning**. You will see why.',
        example: {
          intro: 'This moves one file, `taxes_FINAL_v2.pdf`, into a folder `documents`.',
          label: 'example',
          text: py`import shutil
from pathlib import Path

target = Path("playground/documents")
target.mkdir(exist_ok=True)
shutil.move("playground/taxes_FINAL_v2.pdf", target / "taxes_FINAL_v2.pdf")`,
          lines: [
            '`target.mkdir(exist_ok=True)` makes the folder, and does not complain if it is already there.',
            '`shutil.move(from, to)` moves a file. Give it the **full** new path: the folder and the file name.',
          ],
        },
        task: [
          'Put the loop into a function `tidy(folder)`.',
          'For each file: find its kind, make the folder of that kind, and move the file in with `shutil.move`. Skip folders and hidden files.',
          'Print one line for every move, like in "What you should see".',
          'Run `make_playground.py`, then `tidy.py`, and look at the playground.',
          'Now look inside `playground/images/holiday.jpg`. What happened to the old photo?',
        ],
        expected: {
          label: 'terminal',
          text:
            '$ python make_playground.py\n$ python tidy.py\nmoved Photo.JPG -> images/\nmoved README -> other/\nmoved backup.zip -> archives/\n...\n\n$ ls playground\narchives  documents  images  other\n\n' +
            '$ cat playground/images/holiday.jpg\n                  <- nothing! The old photo was replaced, without any warning\n                     (Mac, Linux and Windows all do this)',
        },
        check: ['The four folders are there', '`playground/images/holiday.jpg` is empty: the old photo is gone'],
        hints: [
          'Inside the loop you need the same three things as in the example: the target folder (`folder / kind_of(path)`), `mkdir`, and `shutil.move`. Skip folders and hidden files with `if not path.is_file() or path.name.startswith("."): continue`.',
          'Search: "python shutil.move file to folder" and "pathlib mkdir exist_ok".',
        ],
        solution: { label: 'tidy.py (the whole file at this step)', text: py`import shutil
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
        if not path.is_file() or path.name.startswith("."):
            continue
        target = folder / kind_of(path)
        target.mkdir(exist_ok=True)
        shutil.move(str(path), str(target / path.name))
        print(f"moved {path.name} -> {target.name}/")


tidy(PLAYGROUND)` },
        why: [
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
          text: '$ python make_playground.py\n$ python tidy.py\n...\nmoved holiday.jpg -> images/holiday_1.jpg\n...\n\n$ cat playground/images/holiday.jpg\nthe old photo',
        },
        check: ['The line `moved holiday.jpg -> images/holiday_1.jpg` is there', '`playground/images/holiday.jpg` still says `the old photo`'],
        hints: [
          'Start the counter at `1`. In the loop: build the candidate name like in the example, return it if it does not exist, otherwise add `1` to the counter.',
          'Search: "python generate unique filename if file exists".',
        ],
        solution: { label: 'tidy.py (the whole file at this step)', text: py`import shutil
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


def free_path(path):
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
        if not path.is_file() or path.name.startswith("."):
            continue
        target = folder / kind_of(path)
        target.mkdir(exist_ok=True)
        destination = free_path(target / path.name)
        shutil.move(str(path), str(destination))
        print(f"moved {path.name} -> {target.name}/{destination.name}")


tidy(PLAYGROUND)` },
        why: [
          'Never destroy what you did not create. It is also the first question a good reviewer asks: "what if it already exists?"',
          '`free_path` has one job and a clear name, so we can test it alone later.',
          'On Windows and Mac `Photo.JPG` and `photo.jpg` are the same name. On Linux they are different. The script follows what your computer says.',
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
          'Give `tidy` a second argument `dry_run`, with the default `True`.',
          'When it is true, print `would move ...` and do **not** touch the files. Do not even make the folders.',
          'Run it as a dry run first. Check that the playground did not change. Then run it for real with `dry_run=False`.',
        ],
        expected: {
          label: 'terminal',
          text: '$ python make_playground.py\n$ python tidy.py\nwould move Photo.JPG -> images/Photo.JPG\nwould move README -> other/README\n...\nwould move holiday.jpg -> images/holiday_1.jpg\n...\n\n$ ls playground\nPhoto.JPG  README  backup.zip  ...   <- nothing moved',
        },
        check: ['The lines say `would move`', 'The files are still where they were'],
        hints: [
          'An `if dry_run:` with a `continue` inside it, put before the `mkdir` and the `move`, is enough.',
          'Search: "dry run mode script what is it" if the idea is new. The code itself is only an if.',
        ],
        solution: { label: 'tidy.py (the whole file at this step)', text: py`import shutil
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


def free_path(path):
    """The path itself if it is free, otherwise name_1.ext, name_2.ext, ..."""
    if not path.exists():
        return path
    number = 1
    while True:
        candidate = path.with_name(f"{path.stem}_{number}{path.suffix}")
        if not candidate.exists():
            return candidate
        number += 1


def tidy(folder, dry_run=True):
    for path in sorted(folder.iterdir()):
        if not path.is_file() or path.name.startswith("."):
            continue
        target = folder / kind_of(path)
        destination = free_path(target / path.name)
        if dry_run:
            print(f"would move {path.name} -> {target.name}/{destination.name}")
            continue
        target.mkdir(exist_ok=True)
        shutil.move(str(path), str(destination))
        print(f"moved {path.name} -> {target.name}/{destination.name}")


tidy(PLAYGROUND, dry_run=True)` },
        why: [
          'A dry run is the seat belt of every script that changes things. Real tools have it too: `git clean -n`, `rsync --dry-run`.',
          '`dry_run=True` is the default on purpose: if you forget the argument, the script does the safe thing.',
          'The preview is almost always right. In rare cases, for example two files that would get the same new name, it can be wrong, because nothing has moved yet.',
        ],
      },
      {
        title: 'Keep a log',
        goal: 'Every line the script prints is also saved in `tidy.log`, with the time.',
        example: {
          intro: 'This adds one line to a file.',
          label: 'example',
          text: py`from datetime import datetime
from pathlib import Path

HERE = Path(__file__).parent
log_file = HERE / "hello.log"

with open(log_file, "a") as log:
    log.write(f"{datetime.now():%H:%M:%S}  hello\n")`,
          lines: [
            '`"a"` means "append": add to the end of the file and keep what is already there.',
            '`datetime.now()` is the time right now. `%H:%M:%S` is how to write it: hours, minutes, seconds.',
            '`\\n` ends the line.',
            '`__file__` is the location of the script itself, and `.parent` is the folder it is in. So the log goes **next to the script**, whichever folder you run it from.',
          ],
        },
        task: [
          'Try the example first: run it twice, then open `hello.log`.',
          'Write a function `say(message)`. It prints the message **and** adds it to `tidy.log` (next to the script) with the date and time (`%Y-%m-%d %H:%M:%S`).',
          'Use `say` instead of `print` in `tidy`.',
          'Run the script twice and open `tidy.log`.',
        ],
        expected: {
          label: 'tidy.log',
          text: '2026-12-07 19:11:54  would move Photo.JPG -> images/Photo.JPG\n2026-12-07 19:11:54  would move README -> other/README\n...',
        },
        check: ['`tidy.log` is in your project folder', 'It has a line for every move, with the time'],
        hints: [
          'Use the example, but with the file name `tidy.log` and the message instead of `hello`. Do not forget `print(message)`.',
          'Search: "python append line to file with timestamp".',
        ],
        solution: { label: 'tidy.py (the whole file at this step)', text: py`import shutil
from datetime import datetime
from pathlib import Path

PLAYGROUND = Path("playground")
HERE = Path(__file__).parent
LOG_FILE = HERE / "tidy.log"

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


def free_path(path):
    """The path itself if it is free, otherwise name_1.ext, name_2.ext, ..."""
    if not path.exists():
        return path
    number = 1
    while True:
        candidate = path.with_name(f"{path.stem}_{number}{path.suffix}")
        if not candidate.exists():
            return candidate
        number += 1


def say(message):
    print(message)
    with LOG_FILE.open("a", encoding="utf-8") as log:
        log.write(f"{datetime.now():%Y-%m-%d %H:%M:%S}  {message}\n")


def tidy(folder, dry_run=True):
    for path in sorted(folder.iterdir()):
        if not path.is_file() or path.name.startswith("."):
            continue
        target = folder / kind_of(path)
        destination = free_path(target / path.name)
        if dry_run:
            say(f"would move {path.name} -> {target.name}/{destination.name}")
            continue
        target.mkdir(exist_ok=True)
        shutil.move(str(path), str(destination))
        say(f"moved {path.name} -> {target.name}/{destination.name}")


tidy(PLAYGROUND, dry_run=True)` },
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
          'Try the example first: save it as `example.py` and run it.',
          'Create `config.json` next to `tidy.py`, with the same kinds as your dictionary. JSON has no sets, so use lists.',
          'Write `load_kinds()`. It reads the file and returns the dictionary, with every list turned back into a set. Delete the old `KINDS` dictionary.',
          'Break the file on purpose: a comma at the end of a list, no file at all, `"jpg"` without the dot. Each time the script should stop with **one** clear message. (`sys.exit("message")` stops the script with a message.)',
        ],
        expected: {
          label: 'terminal',
          text: '$ python tidy.py        # a comma too many in config.json\nconfig.json is not valid JSON (line 1): Illegal trailing comma before end of array\n\n$ python tidy.py        # "jpg" without a dot\nconfig.json: "jpg" in "images" must start with a dot, like ".jpg"',
        },
        check: ['The script still works with a good `config.json`', 'Each broken config gives one short message, not twenty lines'],
        trouble: [{ error: 'Your JSON message looks a little different', fix: 'The wording comes from Python and changes between versions. If it is short and clear, it is fine.' }],
        hints: [
          'Open the file with `CONFIG_FILE.open(encoding="utf-8")` and use `json.load(file)` inside a `try`. Catch `FileNotFoundError` and `json.JSONDecodeError`. The error has `.lineno` and `.msg`.',
          'Search: "python read json file into dictionary" and "python try except json.JSONDecodeError".',
        ],
        solution: [
          {
            label: 'config.json',
            text: py`{
  "images": [".jpg", ".jpeg", ".png", ".gif"],
  "documents": [".pdf", ".docx", ".txt"],
  "archives": [".zip", ".tar", ".gz"]
}`,
          },
          { label: 'tidy.py (the whole file at this step)', text: py`import json
import shutil
import sys
from datetime import datetime
from pathlib import Path

PLAYGROUND = Path("playground")
HERE = Path(__file__).parent
LOG_FILE = HERE / "tidy.log"
CONFIG_FILE = HERE / "config.json"


def load_kinds():
    try:
        with CONFIG_FILE.open(encoding="utf-8") as file:
            data = json.load(file)
    except FileNotFoundError:
        sys.exit(f"Config file not found: {CONFIG_FILE}")
    except json.JSONDecodeError as error:
        sys.exit(f"{CONFIG_FILE.name} is not valid JSON (line {error.lineno}): {error.msg}")

    for kind, extensions in data.items():
        for extension in extensions:
            if not extension.startswith("."):
                sys.exit(f'{CONFIG_FILE.name}: "{extension}" in "{kind}" must start with a dot, like ".jpg"')
    return {kind: set(extensions) for kind, extensions in data.items()}


KINDS = load_kinds()


def kind_of(path):
    for kind, extensions in KINDS.items():
        if path.suffix.lower() in extensions:
            return kind
    return "other"


def free_path(path):
    """The path itself if it is free, otherwise name_1.ext, name_2.ext, ..."""
    if not path.exists():
        return path
    number = 1
    while True:
        candidate = path.with_name(f"{path.stem}_{number}{path.suffix}")
        if not candidate.exists():
            return candidate
        number += 1


def say(message):
    print(message)
    with LOG_FILE.open("a", encoding="utf-8") as log:
        log.write(f"{datetime.now():%Y-%m-%d %H:%M:%S}  {message}\n")


def tidy(folder, dry_run=True):
    for path in sorted(folder.iterdir()):
        if not path.is_file() or path.name.startswith("."):
            continue
        target = folder / kind_of(path)
        destination = free_path(target / path.name)
        if dry_run:
            say(f"would move {path.name} -> {target.name}/{destination.name}")
            continue
        target.mkdir(exist_ok=True)
        shutil.move(str(path), str(destination))
        say(f"moved {path.name} -> {target.name}/{destination.name}")


tidy(PLAYGROUND, dry_run=True)` },
        ],
        why: [
          'Rules that change often belong in data, not in code. Someone who does not know Python can still edit a JSON file.',
          'People make mistakes in a file they edit by hand. A good tool says **what** is wrong and **where**.',
        ],
      },
      {
        title: 'Run it from the terminal',
        goal: 'A real command: `python tidy.py some-folder`, which shows what it would do. With `--apply` it does it.',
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
          'Use `argparse` to read the folder to tidy, and an `--apply` flag. **Without** `--apply` the script does a dry run. The safe way stays the default.',
          'Make `tidy` return the list of moves, as pairs `(source, destination)`.',
          'Put the starting code in a function `main()`, and call it only when the file is run directly (`if __name__ == "__main__":`).',
          'At the end print a summary: how many files, and how many had to be renamed.',
          'Refuse to run when the folder does not exist, or when it is your home folder, the root of a drive, or the folder of the script. (`Path.home()`, `.resolve()` and `folder.anchor` help.)',
        ],
        expected: {
          label: 'terminal',
          text:
            '$ python tidy.py playground\nwould move Photo.JPG -> images/Photo.JPG\n...\nDry run: 10 files would move, 1 would be renamed. Add --apply to do it.\n\n' +
            '$ python tidy.py playground --apply\nmoved Photo.JPG -> images/Photo.JPG\n...\nDone: 10 files moved, 1 renamed so nothing was overwritten.\n\n' +
            '$ python tidy.py ~\ntidy.py: error: /Users/you is too important to tidy',
        },
        check: ['Without `--apply` nothing moves', 'With `--apply` the files move', 'The script works from any folder, and refuses your home folder'],
        hints: [
          'Use `type=Path` for the folder, so you get a `Path` and can call `.is_dir()`. `parser.error("...")` stops with a message. A file was renamed when `source.name != destination.name`. Make the flag `--apply` and set `dry_run = not args.apply`.',
          'Search: "python argparse positional argument and flag example" and "python if __name__ == __main__ why".',
        ],
        solution: { label: 'tidy.py (the whole file at this step)', text: py`import argparse
import json
import shutil
import sys
from datetime import datetime
from pathlib import Path

HERE = Path(__file__).parent
LOG_FILE = HERE / "tidy.log"
CONFIG_FILE = HERE / "config.json"


def load_kinds():
    try:
        with CONFIG_FILE.open(encoding="utf-8") as file:
            data = json.load(file)
    except FileNotFoundError:
        sys.exit(f"Config file not found: {CONFIG_FILE}")
    except json.JSONDecodeError as error:
        sys.exit(f"{CONFIG_FILE.name} is not valid JSON (line {error.lineno}): {error.msg}")

    for kind, extensions in data.items():
        for extension in extensions:
            if not extension.startswith("."):
                sys.exit(f'{CONFIG_FILE.name}: "{extension}" in "{kind}" must start with a dot, like ".jpg"')
    return {kind: set(extensions) for kind, extensions in data.items()}


KINDS = load_kinds()


def kind_of(path):
    for kind, extensions in KINDS.items():
        if path.suffix.lower() in extensions:
            return kind
    return "other"


def free_path(path):
    """The path itself if it is free, otherwise name_1.ext, name_2.ext, ..."""
    if not path.exists():
        return path
    number = 1
    while True:
        candidate = path.with_name(f"{path.stem}_{number}{path.suffix}")
        if not candidate.exists():
            return candidate
        number += 1


def say(message):
    print(message)
    with LOG_FILE.open("a", encoding="utf-8") as log:
        log.write(f"{datetime.now():%Y-%m-%d %H:%M:%S}  {message}\n")


def tidy(folder, dry_run=True):
    """Moves every file into the folder of its kind. Returns a list of (source, destination)."""
    moves = []
    for path in sorted(folder.iterdir()):
        if not path.is_file() or path.name.startswith("."):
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
    parser.add_argument("--apply", action="store_true", help="really move the files (without it, only show)")
    args = parser.parse_args()

    folder = args.folder.resolve()
    if not folder.is_dir():
        parser.error(f"{args.folder} is not a folder")
    if folder in (Path.home(), Path(folder.anchor), HERE):
        parser.error(f"{folder} is too important to tidy")

    dry_run = not args.apply
    moves = tidy(folder, dry_run)
    renamed = sum(1 for source, destination in moves if source.name != destination.name)
    if dry_run:
        say(f"Dry run: {len(moves)} files would move, {renamed} would be renamed. Add --apply to do it.")
    else:
        say(f"Done: {len(moves)} files moved, {renamed} renamed so nothing was overwritten.")


if __name__ == "__main__":
    main()` },
        why: [
          'Until now the folder was written inside the script. Now it is an **input**, so the same script works on any folder.',
          'The safe action is the easy one, and the dangerous one needs a word you type on purpose. Many real tools work this way.',
          '`if __name__ == "__main__"` means "run this only when the file is started directly", so tests can import the functions without running them.',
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
        check: ['Your repository is on GitHub', 'The README shows how to run the script', '`.venv` and `playground` are not in the repository'],
        hints: [
          'A good README answers three questions: what is this, how do I run it, and what will I see? A short block of output is worth a hundred words.',
          'Search: "github create repository push existing local project" and "gitignore python venv".',
        ],
        solution: [
          {
            label: 'README.md',
            text:
              '# tidy\n\nSorts the files of a folder into folders by type. It never overwrites a file.\n\n## Use\n\n```\npython tidy.py ~/Downloads           # only show what would happen\npython tidy.py ~/Downloads --apply   # do it\n```\n\n' +
              'The rules are in `config.json`. Every move is written to `tidy.log`.\n\n## Example\n\n```\nwould move holiday.jpg -> images/holiday_1.jpg\nwould move taxes_FINAL_v2.pdf -> documents/taxes_FINAL_v2.pdf\nDry run: 10 files would move, 1 would be renamed. Add --apply to do it.\n```',
          },
          { label: '.gitignore', text: '.venv/\nplayground/\ntidy.log\n__pycache__/' },
        ],
        why: [
          'The README is the front door. Without it, nobody knows what the project does, even if the code is great.',
          'Small commits with clear messages are what a recruiter or a teammate reads first. The history is the story of your project.',
          'Ideas for later: sort by date, look inside subfolders, ignore some files, run it every day by itself.',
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
          'Create `test_tidy.py` next to `tidy.py`. Import what you test: `import tidy` and `from tidy import free_path, kind_of`.',
          'Make the tests write their log into a temporary place, so they do not fill your real `tidy.log`: `tidy.LOG_FILE = Path(tempfile.gettempdir()) / "tidy-test.log"`.',
          'Test `kind_of` with a known extension, with capital letters (`.JPG`) and with an unknown one.',
          'Test `free_path` when the name is free and when it is taken.',
          'Test `tidy.tidy` on a **temporary** folder: a file goes to the right folder, a dry run changes nothing, a hidden file stays, and an old file is never overwritten.',
          'Run them with `python -m unittest`.',
        ],
        expected: {
          label: 'terminal',
          text: '$ python -m unittest\n.........\n----------------------------------------------------------------------\nRan 9 tests in 0.003s\n\nOK',
        },
        check: ['`python -m unittest` ends with `OK`', 'Your real `tidy.log` did not get new lines from the tests'],
        hints: [
          '`tempfile.TemporaryDirectory()` gives you a folder that is deleted when the `with` block ends. Put files in it, run `tidy.tidy`, then check with `.exists()` and `assertTrue`.',
          'Search: "python unittest example assertEqual" and "python tempfile TemporaryDirectory with".',
        ],
        solution: { label: 'test_tidy.py', text: py`import tempfile
import unittest
from pathlib import Path

import tidy
from tidy import free_path, kind_of

# the tests write their log into a temporary place, not into your real tidy.log
tidy.LOG_FILE = Path(tempfile.gettempdir()) / "tidy-test.log"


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
            tidy.tidy(root, dry_run=False)
            self.assertTrue((root / "images" / "a.jpg").exists())

    def test_a_dry_run_changes_nothing(self):
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            (root / "a.jpg").touch()
            tidy.tidy(root, dry_run=True)
            self.assertTrue((root / "a.jpg").exists())
            self.assertFalse((root / "images").exists())

    def test_hidden_files_stay_where_they_are(self):
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            (root / ".DS_Store").touch()
            tidy.tidy(root, dry_run=False)
            self.assertTrue((root / ".DS_Store").exists())

    def test_an_old_file_is_never_overwritten(self):
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            (root / "images").mkdir()
            (root / "images" / "a.jpg").write_text("old")
            (root / "a.jpg").write_text("new")
            tidy.tidy(root, dry_run=False)
            self.assertEqual((root / "images" / "a.jpg").read_text(), "old")
            self.assertEqual((root / "images" / "a_1.jpg").read_text(), "new")


if __name__ == "__main__":
    unittest.main()` },
        why: [
          'A test is a question you ask the code, and the computer answers in a blink. After a change you run them all and know in a second if you broke something.',
          'The last test is for the bug from step 6. Once a bug has a test, it cannot come back unnoticed.',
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
          'After a real run (with `--apply`), save the moves in `last_run.json` next to the script: where each file came from and where it went. Paths are not JSON, so use `str(path)`.',
          'Add a `--undo` flag. It reads the file, moves every file back **in reverse order** (`reversed(moves)`), and deletes `last_run.json` (`.unlink()`).',
          'If there is nothing to undo, say so and stop. With `--undo` the folder is not needed, so make it optional (`nargs="?"`).',
          'Try it: run the script with `--apply`, then `--undo`, and compare the playground with the beginning.',
        ],
        expected: {
          label: 'terminal',
          text: '$ python tidy.py playground --apply\nDone: 10 files moved, 1 renamed so nothing was overwritten.\n\n$ python tidy.py --undo\nmoved back Photo.JPG\nmoved back README\n...\n\n$ python tidy.py --undo\nNothing to undo.',
        },
        check: ['After `--undo` the playground looks like before the run', 'A second `--undo` says `Nothing to undo.`'],
        hints: [
          'Make a list of dictionaries like in the example: `{"from": str(source), "to": str(destination)}`. Save it with `write_text`, read it with `json.loads`, and move back with `shutil.move(move["to"], move["from"])`.',
          'Search: "python write list of dicts to json file" and "argparse optional positional argument nargs".',
        ],
        solution: { label: 'tidy.py (the whole file, with undo)', text: py`import argparse
import json
import shutil
import sys
from datetime import datetime
from pathlib import Path

HERE = Path(__file__).parent
LOG_FILE = HERE / "tidy.log"
CONFIG_FILE = HERE / "config.json"
HISTORY_FILE = HERE / "last_run.json"


def load_kinds():
    try:
        with CONFIG_FILE.open(encoding="utf-8") as file:
            data = json.load(file)
    except FileNotFoundError:
        sys.exit(f"Config file not found: {CONFIG_FILE}")
    except json.JSONDecodeError as error:
        sys.exit(f"{CONFIG_FILE.name} is not valid JSON (line {error.lineno}): {error.msg}")

    for kind, extensions in data.items():
        for extension in extensions:
            if not extension.startswith("."):
                sys.exit(f'{CONFIG_FILE.name}: "{extension}" in "{kind}" must start with a dot, like ".jpg"')
    return {kind: set(extensions) for kind, extensions in data.items()}


KINDS = load_kinds()


def kind_of(path):
    for kind, extensions in KINDS.items():
        if path.suffix.lower() in extensions:
            return kind
    return "other"


def free_path(path):
    """The path itself if it is free, otherwise name_1.ext, name_2.ext, ..."""
    if not path.exists():
        return path
    number = 1
    while True:
        candidate = path.with_name(f"{path.stem}_{number}{path.suffix}")
        if not candidate.exists():
            return candidate
        number += 1


def say(message):
    print(message)
    with LOG_FILE.open("a", encoding="utf-8") as log:
        log.write(f"{datetime.now():%Y-%m-%d %H:%M:%S}  {message}\n")


def tidy(folder, dry_run=True):
    """Moves every file into the folder of its kind. Returns a list of (source, destination)."""
    moves = []
    for path in sorted(folder.iterdir()):
        if not path.is_file() or path.name.startswith("."):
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


def main():
    parser = argparse.ArgumentParser(description="Sort the files of a folder into folders by type.")
    parser.add_argument("folder", type=Path, nargs="?", help="the folder to tidy")
    parser.add_argument("--apply", action="store_true", help="really move the files (without it, only show)")
    parser.add_argument("--undo", action="store_true", help="put back the files of the last run")
    args = parser.parse_args()

    if args.undo:
        return undo()
    if args.folder is None:
        parser.error("give me a folder to tidy")

    folder = args.folder.resolve()
    if not folder.is_dir():
        parser.error(f"{args.folder} is not a folder")
    if folder in (Path.home(), Path(folder.anchor), HERE):
        parser.error(f"{folder} is too important to tidy")

    dry_run = not args.apply
    moves = tidy(folder, dry_run)
    renamed = sum(1 for source, destination in moves if source.name != destination.name)
    if dry_run:
        say(f"Dry run: {len(moves)} files would move, {renamed} would be renamed. Add --apply to do it.")
    else:
        save_history(moves)
        say(f"Done: {len(moves)} files moved, {renamed} renamed so nothing was overwritten.")


if __name__ == "__main__":
    main()` },
        why: [
          'A real undo needs a **record** of what happened. You cannot reverse what you did not write down.',
          'This undo is simple, and it has gaps. A new real run replaces `last_run.json`, so you can only undo the last run. If the script stops in the middle, nothing was saved yet. Real tools write the record after every single move.',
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
