// Record Maya's conversation from lesson 3, one real reply at a time.
// Usage: node chat.mjs ../models/gemma3-4b.gguf jobs/chat.json out/chat.json
import fs from 'node:fs';
import { getLlama, LlamaChatSession } from 'node-llama-cpp';

const [, , modelPath, jobPath, outPath] = process.argv;
const llama = await getLlama({ gpu: false });
const model = await llama.loadModel({ modelPath });
const context = await model.createContext({ contextSize: 4096, threads: 4 });
const session = new LlamaChatSession({ contextSequence: context.getSequence(), systemPrompt: '' });
const chat = JSON.parse(fs.readFileSync(jobPath));
// Every message also carries about five tokens that mark who is speaking.
const count = (text) => model.tokenize(text).length + 5;

const turns = [];
for (const [i, u] of chat.user.entries()) {
  const m = (await session.prompt(i ? u : `${chat.system}\n\n${u}`, { temperature: 0, maxTokens: 130 })).trim();
  turns.push({ u, ut: count(u), m, mt: count(m) });
}
fs.writeFileSync(outPath, JSON.stringify({ system: chat.system, st: count(chat.system), turns }, null, 1));
process.exit(0);
