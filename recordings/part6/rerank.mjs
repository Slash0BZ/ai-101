// Score question and passage pairs with a reranking model.
// Usage: node rerank.mjs ../models/qwen3-reranker-0.6b.gguf ../out/part6/pairs.json ../out/part6/rerank.json
import fs from 'node:fs';
import { getLlama } from 'node-llama-cpp';

const [, , modelPath, pairsPath, outPath] = process.argv;
const llama = await getLlama({ gpu: false });
const model = await llama.loadModel({ modelPath });
const context = await model.createRankingContext({ contextSize: 1024, threads: 4 });
const out = {};
for (const { id, q, docs } of JSON.parse(fs.readFileSync(pairsPath))) {
  out[id] = await context.rankAll(q, docs);
  fs.writeFileSync(outPath, JSON.stringify(out));
}
console.log(`${Object.keys(out).length} questions scored`);
process.exit(0);
