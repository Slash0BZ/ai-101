// Measure how many tokens a second each size of Gemma 3 writes. Run it with nothing else running.
// Usage: node measure_speed.mjs ../models ../out/part1/speed.json
import fs from 'node:fs';
import { getLlama, LlamaChatSession } from 'node-llama-cpp';

const [, , folder, outPath] = process.argv;
const llama = await getLlama({ gpu: false });
const speeds = {};
for (const size of ['270m', '1b', '4b', '12b']) {
  const model = await llama.loadModel({ modelPath: `${folder}/gemma3-${size}.gguf` });
  const context = await model.createContext({ contextSize: 1024, threads: 4 });
  const session = new LlamaChatSession({ contextSequence: context.getSequence(), systemPrompt: '' });
  let first = 0;
  let count = 0;
  await session.prompt('Describe a university library in two paragraphs.', {
    temperature: 0, maxTokens: 80, onToken: (tokens) => { first ||= Date.now(); count += tokens.length; },
  });
  speeds[size] = Math.round(((count - 1) / ((Date.now() - first) / 1000)) * 10) / 10;
  await model.dispose();
}
fs.writeFileSync(outPath, JSON.stringify(speeds));
console.log(speeds);
process.exit(0);
