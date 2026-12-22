# Recordings

These scripts ran the models behind the figures and saved the results to `src/data/`. The site only reads the saved files, so you need this folder only to change or check a recording.

## Models

Put these in `recordings/models/`. They are not in the repository because of their size.

| Files | Model |
| --- | --- |
| `gpt2-large.h5`, `gpt2-vocab.json`, `gpt2-merges.txt` | GPT-2 Large, Hugging Face TensorFlow weights |
| `minilm/onnx/model.onnx`, `minilm/onnx/tokenizer.json` | all-MiniLM-L6-v2, ONNX export |
| `gemma3-4b.gguf` | Gemma 3 4B, instruction tuned, Q4_K_M |

## Lesson 2, One token at a time

```
pip install numpy h5py regex
python record_tree.py "story=Once upon a time, there was a" "fact=The capital of Australia is"
python record_temperature.py
```

`record_temperature.py` writes three passages per temperature to `out/passages.json`. One per temperature was chosen by hand for `continuations.json`.

## Lesson 22, RAG end to end

```
pip install numpy onnxruntime tokenizers
npm install --no-save node-llama-cpp
python record_search.py
node record_answers.mjs models/gemma3-4b.gguf out/jobs.json out/answers.json 3600
python grade_answers.py
```

`corpus.py` holds the pages of Fernbrook University, which is invented. The grading rules in `grade_answers.py` are written for these five questions, so change them when you change a question.

## Part 1: lessons 1, 3, 4 and 5

These lessons also need `gemma3-270m.gguf` (F16), `gemma3-1b.gguf` and `gemma3-12b.gguf` (both Q4_K_M) in `models/`. The four Gemma files came from the `ai/gemma3` images on Docker Hub. On four CPU cores the full set takes about two hours, most of it for the 12B model.

```
npm install --no-save node-llama-cpp js-tiktoken
cd part1
mkdir -p ../out/part1
python make_tasks.py
node chat.mjs ../models/gemma3-4b.gguf jobs/chat.json ../out/part1/chat.json
node count_tokens.mjs ../models/gemma3-1b.gguf ../out/part1/tokens.json
for n in 1 3 5; do node run_jobs.mjs ../models/gemma3-4b.gguf jobs/lesson$n.json ../out/part1/lesson$n.json; done
for s in 270m 1b 4b 12b; do node run_jobs.mjs ../models/gemma3-$s.gguf jobs/lesson4.json ../out/part1/lesson4-$s.json; done
for s in 1b 4b; do node run_jobs.mjs ../models/gemma3-$s.gguf jobs/lesson4-rename.json ../out/part1/rename-$s.json; done
node measure_speed.mjs ../models ../out/part1/speed.json
python build_data.py
```

The two `rename` runs are only quoted in the text of lesson 4. `grade.py` decides which answers are right. The verdicts in lesson 1, the pushback outcomes in lesson 5 and all the notes were written by hand in `build_data.py`, so read the answers again after a new recording.
