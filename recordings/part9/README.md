# Part 9: lessons 40 to 43

`texts.mjs` holds everything that is sent to the models, `record.mjs` runs the models, and `build_data.mjs` writes `src/data/part9/`. Verdicts and notes that a program cannot decide are written by hand in `build_data.mjs`, so read the answers again after a new recording.

The models go in `recordings/models/`: `gemma3-1b.gguf` and `gemma3-4b.gguf` as described in the main [README](../README.md), and `gemma4-e4b.gguf` (Gemma 4 E4B, Q4_K_M) from the `ai/gemma4:e4b` image on Docker Hub. On four CPU cores the full set takes about an hour.

```
npm install --no-save node-llama-cpp
mkdir -p ../out/part9
node record.mjs guard ../models/gemma3-1b.gguf ../out/part9/guard-1b.json
for t in guard stream redact recite traces tenants qa; do node record.mjs $t ../models/gemma3-4b.gguf ../out/part9/$t-4b.json; done
for t in screens upgrade; do node record.mjs $t ../models/gemma4-e4b.gguf ../out/part9/$t-e4b.json; done
node build_data.mjs ../out/part9
python grade_upgrade.py ../out/part9/upgrade-e4b.json
```

Run `traces` and `stream` with nothing else running, because their figures show the times. `upgrade` sends the 80 prompts of lesson 4 (`../part1/jobs/lesson4.json`) to the newer model, and `grade_upgrade.py` compares the answers with `src/data/sizes.json`.
