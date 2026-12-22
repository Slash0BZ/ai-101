"""Lesson 17: how many tokens this repository takes, counted with a model's own tokenizer.

Counts the version committed at the given commit, so that later edits do not change the numbers.
"""
import subprocess
from pathlib import Path

from llm import Store, log, tokens

ROOT = Path(__file__).parents[2]
COMMIT = "5078256"


def git(*args):
    return subprocess.run(["git", "-C", str(ROOT), *args], capture_output=True, text=True, check=True).stdout


files = [f for f in git("ls-tree", "-r", "--name-only", COMMIT).split()
         if f.startswith(("src/components/", "src/content/", "src/styles/")) or f == "src/course.mjs"]
store = Store("budget")
store.data = {
    "readme": tokens(git("show", f"{COMMIT}:README.md")),
    "files": len(files),
    "code": sum(tokens(git("show", f"{COMMIT}:{f}")) for f in files),
    "lock": tokens(git("show", f"{COMMIT}:package-lock.json")),
}
store.save()
log(store.data)
