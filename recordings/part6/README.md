# Recordings for Part 6

These scripts wrote `src/data/part6/`. They cover lessons 22, 24 and 25. "RAG end to end" has its own scripts one folder up.

## Models

Put these in `recordings/models/`, next to the ones listed in [the main README](../README.md).

| Files | Model | From |
| --- | --- | --- |
| `minilm/onnx/` | all-MiniLM-L6-v2, ONNX export | Chroma's download bucket |
| `qwen3-reranker-0.6b.gguf` | Qwen3-Reranker 0.6B | `ai/qwen3-reranker:0.6B` on Docker Hub |
| `gemma4-e4b.gguf` | Gemma 4 E4B, instruction tuned, Q4_K_M | `ai/gemma4:e4b-q4_K_M` on Docker Hub |

```
pip install numpy onnxruntime "tokenizers<1" faiss-cpu
npm install --no-save node-llama-cpp
cd recordings/part6
```

## Lesson 22, Search and vector databases

`passages.py` holds the 60 passages and 24 questions.

```
python record_search.py
node rerank.mjs ../models/qwen3-reranker-0.6b.gguf ../out/part6/pairs.json ../out/part6/rerank.json
python record_search.py
python embed_packages.py      # needs Ubuntu 24.04 and apt-get update, about two minutes
python record_ann.py
```

`KeywordLab.jsx` runs keyword search in the browser. `bm25.js` has to give the same scores as `bm25` in `recordings/search.py`.

## Lessons 24 and 25

Start the model in one terminal, and run the scripts in another. Every answer is kept in `out/part6/answers.jsonl`, so a script that is stopped carries on where it was. On four CPU cores the full set takes about an hour and a half.

```
node serve.mjs ../models/gemma4-e4b.gguf
```

```
python record_rewrite.py
python record_sql.py
python record_graph.py
python record_comments.py
python record_agent.py
python record_memory.py
python record_order.py      # the same notes with and without dates, in both orders
python record_poison.py
python build_data.py
```

`build_data.py` adds the verdicts and notes, which were written by hand. Read the answers again after a new recording.
