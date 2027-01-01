"""DevGuard RTL • static review of horizontal HTML/CSS layouts."""
import argparse, json, os, re, sys
from html.parser import HTMLParser
from pathlib import Path

import subprocess

def _scan(source, name):
    result = subprocess.run(["node", str(Path(__file__).with_name("src") / "legacy.cjs"), name],
                            input=source, capture_output=True, text=True, encoding="utf-8", check=True)
    return [(i["line"], i["code"], i["message"]) for i in json.loads(result.stdout)]

def css(source):
    yield from _scan(source, "input.css")

class Document(HTMLParser):
    def __init__(self):
        super().__init__()
        self.source = ""
        self.issues = []
    def feed(self, data):
        self.source += data
    def close(self):
        self.issues = _scan(self.source, "input.html")

def scan(path):
    return _scan(path.read_text(encoding="utf-8-sig"), path.name)

SKIP_DIRS = {'.git', 'node_modules', 'dist', 'build', '.venv', '.next', 'coverage'}
SUPPORTED = {'.html', '.htm', '.css'}

def iter_files(root):
    # Prune dependency and generated directories before walking their contents.
    if root.is_symlink():
        return
    if root.is_file():
        if root.suffix.lower() in SUPPORTED:
            yield root
        return
    for directory, dirs, names in os.walk(root, followlinks=False):
        parent = Path(directory)
        dirs[:] = sorted(d for d in dirs if d not in SKIP_DIRS and not (parent / d).is_symlink())
        for name in sorted(names):
            f = parent / name
            if f.suffix.lower() in SUPPORTED and not f.is_symlink() and f.is_file():
                yield f

def main():
    return subprocess.call(["node", str(Path(__file__).with_name("cli.cjs")), *sys.argv[1:]])
if __name__ == "__main__":
    sys.exit(main())
