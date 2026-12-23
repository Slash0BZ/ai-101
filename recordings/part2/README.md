# Recordings for Part 2, How models are built

The site only reads the saved files in `src/data/part2/`. You need this folder only to change or check a recording. The full set takes about an hour and a half on four CPU cores, most of it for lesson 10.

## Models

Put these in `recordings/models/`, next to the ones from the main README.

| Files | Model | Source |
| --- | --- | --- |
| `gpt2-small.h5`, `gpt2-medium.h5`, `gpt2-large.h5`, `gpt2-xl.h5` | GPT-2 in four sizes | `s3.amazonaws.com/models.huggingface.co/bert/` |
| `clip-vit-b-32.pt` | CLIP ViT-B/32, trained on LAION-400M | open_clip release `v0.2-weights` on GitHub |
| `word2vec-google-news-300.gz` | The word vectors that Google published in 2013 | `gensim-data` release `word2vec-google-news-300` on GitHub |
| `roberta/` | RoBERTa-large | `s3.amazonaws.com/models.huggingface.co/bert/` |
| `gemma3-1b-pt/`, `gemma3-1b-it/`, `gemma3-tokenizer.model` | Gemma 3 1B before and after post-training | `storage.googleapis.com/gemma-data/` |
| `gemma3-1b.gguf`, `gemma3-4b.gguf` | Gemma 3, instruction tuned, Q4_K_M | Docker Hub `ai/gemma3` |
| `granite-4.0-h-tiny.gguf` | Granite 4.0 H Tiny, Q4_K_M | Docker Hub `ai/granite-4.0-h-tiny` |
| `qwen3-1.7b.gguf`, `qwen3-0.6b.gguf` | Qwen3 1.7B, Q4_K_M, and 0.6B, Q8_0 | Docker Hub `ai/qwen3` |

## Commands

```
pip install numpy h5py regex onnxruntime tokenizers transformers torch open_clip_torch scikit-image sentencepiece tensorstore
npm install --no-save node-llama-cpp
cd part2
mkdir -p ../out/part2
M=../models O=../out/part2

python record_embeddings.py                                       # lesson 6
python record_analogy.py                                          # lesson 6, king - man + woman
python record_attention.py                                        # lesson 7
for s in small medium large xl; do python record_loss.py $s; done # lesson 8

for k in pt it; do python gemma3.py $k jobs/base.json $O/base-$k.json; done # lesson 9
node run_jobs.mjs $M/gemma3-4b.gguf jobs/raters.json $O/raters.json
for s in 1b 4b; do node run_jobs.mjs $M/gemma3-$s.gguf jobs/refusals.json $O/refusals-$s.json; done
for m in gemma3-4b granite-4.0-h-tiny; do node run_jobs.mjs $M/$m.gguf jobs/character.json $O/character-$m.json; done
node run_jobs.mjs $M/qwen3-1.7b.gguf jobs/character-qwen.json $O/character-qwen.json # the same questions with thinking switched off

node record_thinking.mjs $M/qwen3-1.7b.gguf budget $O/budget.json # lesson 10
node record_thinking.mjs $M/qwen3-1.7b.gguf split $O/budget.json
node record_thinking.mjs $M/qwen3-0.6b.gguf vote $O/vote.json

python record_fill.py                                             # lesson 11
# Build experts.cpp against llama.cpp and run it on four texts. Its output goes to $O/experts.txt.

python build_data.py
```

## Decided by hand

Read these again after a new recording:

- Lesson 6: the notes under each sentence pair and each animal direction.
- Lesson 7: which four of the 720 attention heads are shown, and their names.
- Lesson 9: whether an answer counts as a refusal, and all notes. Praise and doubt in the rated answers are found by keyword.
- Lesson 10: the notes under the votes, and which four of the six recorded puzzles are shown. Right and wrong are decided by comparing numbers.

These are made up and labelled so in the lessons: the spam messages in lesson 7, and the loss curve and the web pages in lesson 8.
