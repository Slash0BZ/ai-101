# Part 10: lessons 44 to 50

Scripts for the figures of Part 10. Run them from this folder, after `mkdir -p ../out/part10`.

## Models

`gemma3-4b.gguf` as in the main README, plus the PyTorch weights of GPT-2 Large in `../models/gpt2-large/`: `pytorch_model.bin`, `config.json`, `vocab.json` and `merges.txt`.

## Run

```
pip install numpy torch transformers scikit-learn
npm install --no-save node-llama-cpp

python world_model.py short 600 1          # lesson 44: name, seconds of training, threads
python world_model.py long 900 1
python sim_to_real.py                      # lesson 45: 4 training runs, each tested on 25 motor strengths
python finetune.py 4 0.3                   # lesson 46: threads, learning rate
node harness.mjs ../models/gemma3-4b.gguf ../out/part10/harness.json
python steer.py                            # lesson 48
python probe.py
python build_data.py                       # copies the results into src/data/part10
```

On four CPU cores this takes about an hour.

## What to know before you change something

- **World models.** `src/components/part10/world.js` is a second version of the same ball world and the same network, so that both can run in the browser. Change them together.
- **Steering.** `build_data.py` leaves out the runs for "anger". They were recorded, and they were too violent to print.
- **Fine-tuning and the self-improving desk.** The text of lesson 46 quotes these runs, so read it again after a new recording.
- **Everything else in Part 10** (packing circles, the prime test, the time horizons, the launch and the design review) is computed on the page or comes from the sources linked there. `src/data/part10/horizons.json` was copied by hand from METR's published numbers.
