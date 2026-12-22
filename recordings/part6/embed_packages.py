"""Embed the one-line description of every Ubuntu package. Writes ../out/part6/packages.json and packages.npy.

Needs `apt-get update` on Ubuntu 24.04 first. Descriptions that repeat are kept once.
"""

import json, subprocess, sys
from multiprocessing import Pool
from pathlib import Path

import numpy as np

HERE = Path(__file__).parent
sys.path.insert(0, str(HERE.parent))
OUT = HERE.parent / "out" / "part6"


def work(texts):
    from embed import emb

    return emb(texts).astype("float32")


if __name__ == "__main__":
    dump = subprocess.run(["apt-cache", "dumpavail"], capture_output=True, text=True).stdout
    found, name = {}, None
    for line in dump.splitlines():
        if line.startswith("Package: "):
            name = line[9:].strip()
        elif line.startswith(("Description-en: ", "Description: ")):
            found.setdefault(line.split(": ", 1)[1].strip(), name)
    rows = sorted(([n, d] for d, n in found.items()), key=lambda r: len(r[1]))
    with Pool(4) as pool:
        v = np.concatenate(pool.map(work, [[r[1] for r in rows[i : i + 128]] for i in range(0, len(rows), 128)], chunksize=4))
    json.dump(rows, open(OUT / "packages.json", "w"), ensure_ascii=False)
    np.save(OUT / "packages.npy", v)
    print(v.shape)
