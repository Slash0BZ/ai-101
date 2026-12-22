// Ask Gemma 3 4B every question in out/jobs.json and save the answers.
// Usage: node record_answers.mjs models/gemma3-4b.gguf out/jobs.json out/answers.json [seconds]
// It stops after the given number of seconds (150 by default) and picks up where it left off next time.
import fs from 'node:fs';
import { getLlama, LlamaChatSession } from 'node-llama-cpp';

const [, , modelPath, jobsPath, outPath, seconds = '150'] = process.argv;
const llama = await getLlama({ gpu: false });
const model = await llama.loadModel({ modelPath });
const context = await model.createContext({ contextSize: 2048, threads: 4 });
const sequence = context.getSequence();
const answers = fs.existsSync(outPath) ? JSON.parse(fs.readFileSync(outPath)) : {};
const start = Date.now();

for (const job of JSON.parse(fs.readFileSync(jobsPath))) {
  if (answers[job.id]) continue;
  if (Date.now() - start > Number(seconds) * 1000) break;
  await sequence.clearHistory();
  // Gemma has no separate system role, so the instructions go at the top of the message.
  const session = new LlamaChatSession({ contextSequence: sequence, systemPrompt: '' });
  const text = await session.prompt(`${job.system}\n\n${job.user}`, { temperature: 0, maxTokens: 120 });
  answers[job.id] = text.trim();
  session.dispose({ disposeSequence: false });
  fs.writeFileSync(outPath, JSON.stringify(answers, null, 1));
}
console.log(`${Object.keys(answers).length} answers saved`);
process.exit(0);
