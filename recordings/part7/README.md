# Part 7: lessons 26 to 35

These scripts ran the agents of Part 7. The raw runs go to `recordings/out/part7/`, and `build_data.py` turns them into the files in `src/data/part7/`.

## Model

Gemma 4 E4B, instruction tuned, Q4_K_M, from the image `ai/gemma4:e4b` on Docker Hub, with its image projector for lesson 31. It runs in llama.cpp's `llama-server` (build b12359), with thinking switched off.

```
llama-server -m gemma4-e4b.gguf --mmproj gemma4-e4b-mmproj.gguf --port 8099 -c 32768 -np 4 -kvu --jinja
```

`agent.py` holds the address. On four CPU cores the full set takes about two hours.

## Run

```
cd recordings/part7
node capture_screen.mjs <node_modules with playwright>/ ../../src/data/part7/portal.png ../out/part7/screen.json   # lesson 31
python record_trials.py      # lessons 26 and 33
python record_workflow.py    # lesson 26
python record_tools.py       # lesson 27
python record_harness.py     # lesson 28
python record_injection.py   # lesson 29
python record_workers.py     # lesson 30
python record_screen.py      # lesson 31
python record_heartbeat.py   # lesson 32
python record_simuser.py     # lesson 33
python record_specs.py       # lesson 34, runs the programs that the model wrote
python record_reviews.py     # lesson 35
python build_data.py         # or with names, such as: build_data.py harness clicks
```

A script skips the runs that it already has, so it can be stopped and started again.

## What is written by hand

- `campus.py` is the invented university: its records, courses and tools. The help pages come from `../corpus.py`.
- `tasks.py` holds the seven jobs and the code that checks the final records.
- `notes.py` holds every verdict and explanation, and the patterns that sort review comments. Read the runs again after a new recording, because these notes describe one set of runs.
- `src/data/part7/diffs.json` holds the six code changes of lesson 35.
