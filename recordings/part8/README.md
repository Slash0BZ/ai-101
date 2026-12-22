# Part 8: lessons 36, 37 and 38

Lesson 39 has no recordings. Its numbers are prices and specifications, with sources on the page.

## What you need

In `recordings/models/`, all from the `ai/gemma3` images on Docker Hub:

| File | Image tag | Used for |
| --- | --- | --- |
| `gemma3-270m.gguf` (F16) | 270M-F16 | the student, the RL model and the draft model |
| `gemma3-1b-bf16.gguf` | 1b-bf16 | quantization, caching, batching and guessing ahead |
| `gemma3-4b.gguf` (Q4_K_M) | 4B-Q4_K_M | the teacher |

Python with `torch` 2.15 (CPU), `transformers` 5.27, `tokenizers` 0.23 and `gguf`. The llama.cpp programs `llama-server`, `llama-quantize`, `llama-bench` and `llama-batched-bench`, built on the machine you measure with. Everything ran on four CPU cores in about an hour.

## Order

`BIN` is the folder with the llama.cpp programs and `OUT` a folder for raw results. Run from this folder.

```
python convert.py gemma3-270m.gguf small
python convert.py gemma3-1b-bf16.gguf large

# Lesson 36: the teacher writes and labels practice messages
$BIN/llama-server -m ../models/gemma3-4b.gguf -c 8192 -np 8 -t 4 --port 8080 &
python teacher_jobs.py
python ask.py jobs/teacher-write.json $OUT/teacher-write.json
python teacher_label_jobs.py $OUT/teacher-write.json
python ask.py jobs/teacher-label.json $OUT/teacher-label.json
python ask.py jobs/teacher-exam.json $OUT/teacher-exam.json
python keep_messages.py $OUT/teacher-label.json     # writes data/messages.json
kill %1

# Lesson 36: the student. "merge" needs "curve" and "clock" first.
for run in curve clock merge heavy mixed; do python finetune.py small $OUT $run; done

# Lesson 37
python grpo.py checks 30 $OUT/grpo-checks.json small
python grpo.py friendly 30 $OUT/grpo-friendly.json small

# Lesson 38
python inference.py small large $OUT
python inference_jobs.py
./quant.sh $BIN $OUT

python build_data.py $OUT
```

## Things to know

- `data/messages.json` is in the repository, so the training runs can be repeated without the teacher.
- The answers to the 60 quantization questions are graded by `../part1/grade.py`.
- Speeds move by up to 40% between runs on a shared machine, and the odd sizes (6, 4 and 3 bits) are not in order of size. The lesson therefore shows file size and score for each version, and only says that 8 bits was about twice as fast as 16. Reading was 15 to 16 times as fast as writing in every run of the 8-bit file.
- Read the replies again after a new recording. The text of the lessons quotes some of them.
