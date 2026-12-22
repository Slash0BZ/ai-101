// Run a list of prompts through a local model and save every answer.
// Usage: node run_jobs.mjs ../models/gemma3-4b.gguf jobs/raters.json ../out/part2/raters.json [threads]
// A job is { id, q, n?, t?, max? }. Finished jobs are skipped, so a run can be resumed.
import fs from 'node:fs';
import { getLlama, LlamaChatSession } from 'node-llama-cpp';

const [, , modelPath, jobsPath, outPath, threads = '4'] = process.argv;
const llama = await getLlama({ gpu: false });
const model = await llama.loadModel({ modelPath });
const context = await model.createContext({ contextSize: 2048, threads: Number(threads) });
const sequence = context.getSequence();
const out = fs.existsSync(outPath) ? JSON.parse(fs.readFileSync(outPath)) : {};
for (const job of JSON.parse(fs.readFileSync(jobsPath))) {
  const texts = (out[job.id] ??= []);
  for (let i = texts.length; i < (job.n ?? 1); i += 1) {
    const session = new LlamaChatSession({ contextSequence: sequence, systemPrompt: '' });
    texts.push((await session.prompt(job.q, { temperature: job.t ?? 0, seed: 1000 + i, maxTokens: job.max ?? 160 })).trim());
    session.dispose({ disposeSequence: false });
  }
  fs.writeFileSync(outPath, JSON.stringify(out, null, 1));
  console.log(job.id);
}
process.exit(0);
