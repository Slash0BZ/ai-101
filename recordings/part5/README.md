# Recordings for Part 5

These scripts ran the models behind lessons 19, 20 and 21 and saved the results to `src/data/part5/`. The models are the ones in [recordings/README.md](../README.md): `gemma3-1b.gguf`, `gemma3-4b.gguf` and `gemma3-12b.gguf`, plus MiniLM for the search. The full set takes about three and a half hours on four processor cores, more than an hour of it for the 12B model.

```
pip install numpy onnxruntime "tokenizers<1"
npm install --no-save node-llama-cpp
cd part5
mkdir -p jobs ../out/part5
run() { node run_jobs.mjs ../models/gemma3-$1.gguf jobs/$2.json ../out/part5/$3.json; }

# Lesson 19: the 40 logged questions, for five versions of the assistant and then a larger model
python make_traces.py log
run 4b log log
run 12b log-12b log-12b

# Lesson 19: 80 test questions written by the model, and the assistant's answers to them
python make_other.py
run 4b questions questions
for s in asked combined; do python make_traces.py $s; run 4b $s $s; done

# Lesson 20: answers to grade, and models as judges
run 4b to-grade to-grade
for s in 1b 4b; do run $s sql sql-$s; done
python make_judges.py single; python make_judges.py pairs; python make_judges.py bench
for s in 4b 12b; do run $s judge-single judge-$s; done
run 4b judge-pairs judge-pairs
run 4b judge-bench judge-bench
run 12b judge-bench judge-bench-12b

# Lesson 21: repeated runs, puzzles and battles
python make_repeat.py
run 1b repeat repeat
run 4b puzzles puzzles
for s in 1b 4b; do run $s battles-$s battles-$s; done

python build_data.py
```

`questions.py` holds the 40 questions. `rules.py` holds how they are graded: three yes-or-no checks, a rule for each question with the exact words on the page that it comes from, and the reason for every answer that fails. `labels.py` holds our other notes and verdicts. All of them were made by hand after reading every answer. They belong to one set of runs, so read the answers again after a new recording.

`benchmarks.json` is not a recording. It holds published scores, and the lesson lists the sources. Check them when you update the lesson.
