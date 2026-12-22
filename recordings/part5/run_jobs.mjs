// Run a list of prompts through a local model and save every answer.
// Usage: node run_jobs.mjs ../models/gemma3-4b.gguf jobs/log.json ../out/part5/log.json [threads]
// A job is { id, system?, user, n?, t?, max? }. Finished answers are skipped, so a run can be resumed.
// At temperature 0 the same prompt gives the same answer, so a repeated prompt is copied instead of run again.
import fs from 'node:fs';
import { getLlama, LlamaChatSession } from 'node-llama-cpp';

const [, , modelPath, jobsPath, outPath, threads = '4'] = process.argv;
const llama = await getLlama({ gpu: false, maxThreads: Number(threads) });
const model = await llama.loadModel({ modelPath });
const context = await model.createContext({ contextSize: 4096, threads: Number(threads) });
const sequence = context.getSequence();
const out = fs.existsSync(outPath) ? JSON.parse(fs.readFileSync(outPath)) : {};
const jobs = JSON.parse(fs.readFileSync(jobsPath));
const same = (a, b) => a.system === b.system && a.user === b.user && a.max === b.max;

for (const job of jobs) {
  const twin = !job.t && jobs.find((x) => x !== job && !x.t && same(x, job) && out[x.id]?.length);
  if (twin) out[job.id] ??= out[twin.id];
  const answers = (out[job.id] ??= []);
  for (let i = answers.length; i < (job.n ?? 1); i += 1) {
    // Gemma has no separate system role, so the instructions go at the top of the message.
    const session = new LlamaChatSession({ contextSequence: sequence, systemPrompt: '' });
    const text = await session.prompt(job.system ? `${job.system}\n\n${job.user}` : job.user, {
      temperature: job.t ?? 0,
      seed: 1000 + i,
      maxTokens: job.max ?? 120,
    });
    answers.push(text.trim());
    session.dispose({ disposeSequence: false });
    fs.writeFileSync(outPath, JSON.stringify(out, null, 1));
  }
}
fs.writeFileSync(outPath, JSON.stringify(out, null, 1));
console.log(`${Object.keys(out).length} jobs saved to ${outPath}`);
process.exit(0);
