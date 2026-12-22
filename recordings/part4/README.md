# Part 4 recordings

Lessons 15 to 18. All models run in [llama.cpp](https://github.com/ggml-org/llama.cpp)'s `llama-server`, which the scripts call over HTTP. Put the models in `recordings/models/`. Besides the Gemma files listed in the main recordings README, `lesson15_roles.py`, `lesson16_tools.py`, `lesson17_load.py` and `lesson17_compact.py` need `qwen3.5-4b.gguf` (Q4_K_M), which comes from the `ai/qwen3.5` image on Docker Hub. It was chosen because it has a real system role and was trained to call tools.

```
pip install regex
llama-server -m ../models/gemma3-4b.gguf --port 8101 -t 4 -c 16384 -np 4 --swa-full --jinja
```

Without `--swa-full`, Gemma reads a shared beginning again for every question, and `lesson17_position.py` takes hours.

| Server | Scripts |
| --- | --- |
| Gemma 3 4B, one slot, nothing else running | `lesson18_wait.py`, `lesson17_position.py`, `lesson18_reply.py` |
| Gemma 3 4B, four slots | `lesson15_parts.py`, `lesson15_chain.py`, `lesson16_extract.py`, `lesson16_steps.py`, `lesson18_cascade.py 4b` |
| Qwen3.5 4B, four slots | `lesson15_roles.py`, `lesson16_tools.py`, `lesson17_load.py`, `lesson17_compact.py`, `lesson17_budget.py` |
| Gemma 3 1B | `lesson18_cascade.py 1b` |
| Gemma 3 4B, and Gemma 3 12B on port 8102 | `lesson15_optimize.py`, then with `PORT=8102`: `lesson16_extract.py -12b` and `lesson18_cascade.py 12b` |

Answers go to `recordings/out/part4/`, and a script that is started again only runs what is missing. `python build_data.py` then writes the files in `src/data/part4/`. On four CPU cores the full set takes a little over an hour.

The verdicts for roles, chaining, compaction, page loading and tool results were written by hand in `build_data.py` and `verdicts.py`, so read the answers again after a new recording. The other verdicts come from short checks in the scripts. The figures about blocks, levers and parallel calls calculate their numbers in the page and need no recording.
