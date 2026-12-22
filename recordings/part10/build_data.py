"""Copy the recordings into the site, keeping only what the figures show."""
import json
from pathlib import Path

OUT, SITE = Path("../out/part10"), Path("../../src/data/part10")
load = lambda n: json.loads((OUT / f"{n}.json").read_text())
save = lambda n, d: (SITE / f"{n}.json").write_text(json.dumps(d, ensure_ascii=False, separators=(",", ":")))

for name in ("world-long", "world-short", "sim", "probe", "finetune", "harness"):
    save(name, load(name))
steer = load("steer")
steer["runs"] = [r for r in steer["runs"] if r["topic"] != "anger"]  # recorded too, but too violent to print
save("steer", steer)
