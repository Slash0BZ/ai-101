"""Run many jobs four at a time, saving after each one, so that a run can be stopped and resumed."""
import json
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path

OUT = Path(__file__).parent.parent / "out" / "part7"
OUT.mkdir(parents=True, exist_ok=True)


def run_all(name, jobs, fn, workers=4):
    """`jobs` maps an id to the arguments of `fn`."""
    path = OUT / f"{name}.json"
    done = json.loads(path.read_text()) if path.exists() else {}
    with ThreadPoolExecutor(workers) as pool:
        waiting = {pool.submit(fn, *args): k for k, args in jobs.items() if k not in done}
        for f in as_completed(waiting):
            done[waiting[f]] = f.result()
            path.write_text(json.dumps({k: done[k] for k in jobs if k in done}, indent=1))
    print(name, len(done), "saved")
    return done
