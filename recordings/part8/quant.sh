#!/bin/sh
# Run the 60 questions of the quantization test on six versions of Gemma 3 1B, then time each one.
# Usage: ./quant.sh FOLDER_WITH_LLAMA_CPP_PROGRAMS OUT_DIR. Needs models/gemma3-1b-bf16.gguf.
set -e
bin=$1 out=$2 here=$(cd "$(dirname "$0")" && pwd) full="$here/../models/gemma3-1b-bf16.gguf"
for level in BF16 Q8_0 Q6_K Q4_K_M Q3_K_M Q2_K; do
  file="$out/1b-$level.gguf"
  [ $level = BF16 ] && file=$full
  [ -f "$file" ] || "$bin/llama-quantize" "$full" "$file" $level 4
  "$bin/llama-server" -m "$file" -c 8192 -np 4 -t 4 --port 8090 >/dev/null 2>&1 &
  server=$!
  until curl -s --noproxy '*' localhost:8090/health | grep -q ok; do sleep 1; done
  python3 "$here/ask.py" "$here/jobs/quant.json" "$out/quant-$level.json" 8090
  kill $server
  wait $server || true
done
for level in BF16 Q8_0 Q6_K Q4_K_M Q3_K_M Q2_K; do
  file="$out/1b-$level.gguf"
  [ $level = BF16 ] && file=$full
  "$bin/llama-bench" -m "$file" -p 1000 -n 48 -t 4 -r 3 -o json > "$out/bench-$level.json"
done
"$bin/llama-batched-bench" -m "$out/1b-Q8_0.gguf" -c 6144 -b 2048 -ub 512 -t 4 -npp 64 -ntg 32 -npl 1,2,4,8,16,32 > "$out/batch.txt" 2>&1
