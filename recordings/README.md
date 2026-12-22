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
