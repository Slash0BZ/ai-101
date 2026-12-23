"""Lesson 6: sums of word vectors, with the vectors that Google published in 2013. Shows the closest words before the input words are removed."""

import gzip, json, sys
from pathlib import Path

import numpy as np

KEEP = 400_000  # the file starts with the most frequent words
SUMS = [["king", "man", "woman"], ["Paris", "France", "Japan"], ["sushi", "Japan", "Germany"], ["doctor", "man", "woman"]]

with gzip.open(sys.argv[1] if len(sys.argv) > 1 else "../models/word2vec-google-news-300.gz") as f:
    _, size = map(int, f.readline().split())
    words, m = [], np.zeros((KEEP, size), np.float32)
    for i in range(KEEP):
        w = b""
        while (c := f.read(1)) != b" ":
            w += c
        words.append(w.strip().decode("utf8", "ignore"))
        m[i] = np.frombuffer(f.read(4 * size), np.float32)
m /= np.linalg.norm(m, axis=1, keepdims=True)
at = {w: i for i, w in reversed(list(enumerate(words)))}
out = []
for a, b, c in SUMS:
    v = m[at[a]] - m[at[b]] + m[at[c]]
    s = m @ (v / np.linalg.norm(v))
    out.append({"sum": [a, b, c], "near": [[words[i].replace("_", " "), round(float(s[i]), 2)] for i in np.argsort(-s)[:8]]})
    print(out[-1])
json.dump(out, open(Path(__file__).parent / "../../src/data/part2/analogy.json", "w"))
