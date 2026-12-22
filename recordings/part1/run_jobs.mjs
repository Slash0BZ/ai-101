// Run a list of prompts through a local model and save every answer.
// Usage: node run_jobs.mjs ../models/gemma3-4b.gguf jobs/skills.json out/skills.json
// A job is { id, system?, turns: [{ u: 'user text' }, { m: 'model text' }, ...], n?, t?, max? }.
// The last turn is the one the model answers. Finished jobs are skipped, so a run can be resumed.
import fs from 'node:fs';
import { getLlama, LlamaChatSession } from 'node-llama-cpp';

const [, , modelPath, jobsPath, outPath] = process.argv;
const llama = await getLlama({ gpu: false });
const model = await llama.loadModel({ modelPath });
const context = await model.createContext({ contextSize: 4096, threads: 4 });
const sequence = context.getSequence();
const out = fs.existsSync(outPath) ? JSON.parse(fs.readFileSync(outPath)) : {};

for (const job of JSON.parse(fs.readFileSync(jobsPath))) {
  const wanted = job.n ?? 1;
  const record = (out[job.id] ??= { text: [], out: 0, gen: 0 });
  for (let i = record.text.length; i < wanted; i += 1) {
    const session = new LlamaChatSession({ contextSequence: sequence, systemPrompt: '' });
    const turns = job.turns.map((x) => ({ ...x }));
    // Gemma has no separate system role, so the instructions go at the top of the first message.
    if (job.system) turns[0].u = `${job.system}\n\n${turns[0].u}`;
    const history = turns.slice(0, -1).map((x) => (x.u !== undefined ? { type: 'user', text: x.u } : { type: 'model', response: [x.m] }));
    if (history.length) session.setChatHistory(history);
    let first = 0;
    const text = await session.prompt(turns.at(-1).u, {
      temperature: job.t ?? 0,
      seed: 1000 + i,
      maxTokens: job.max ?? 120,
      onToken: (tokens) => { first ||= Date.now(); record.out += tokens.length; },
    });
    record.gen += Date.now() - first;
    record.text.push(text.trim());
    session.dispose({ disposeSequence: false });
  }
  fs.writeFileSync(outPath, JSON.stringify(out));
}
console.log(`${Object.keys(out).length} jobs saved to ${outPath}`);
process.exit(0);
