// Keep one model loaded and answer over HTTP, so that the Python scripts can talk to it.
// Usage: node serve.mjs ../models/gemma4-e4b.gguf [port]
// POST { turns: [{ u }, { m }, ..., { u }], max?, t?, seed? } and get { text, sent, out }.
// `sent` counts every token the model received for this call, `out` the tokens it wrote.
import http from 'node:http';
import { getLlama, LlamaChatSession, Gemma4ChatWrapper } from 'node-llama-cpp';

const [, , modelPath, port = '8126'] = process.argv;
const llama = await getLlama({ gpu: false });
const model = await llama.loadModel({ modelPath });
const context = await model.createContext({ contextSize: 6144, threads: 4 });
const sequence = context.getSequence();
// Gemma 4 can think before it answers. That is switched off, so answers come straight away.
const chatWrapper = modelPath.includes('gemma4') ? new Gemma4ChatWrapper({ reasoning: false }) : 'auto';
let queue = Promise.resolve();

async function answer({ turns, max = 160, t = 0, seed = 1 }) {
  const session = new LlamaChatSession({ contextSequence: sequence, chatWrapper, systemPrompt: '' });
  const history = turns.slice(0, -1).map((x) => (x.u !== undefined ? { type: 'user', text: x.u } : { type: 'model', response: [x.m] }));
  if (history.length) session.setChatHistory(history);
  let out = 0;
  const text = await session.prompt(turns.at(-1).u, { temperature: t, seed, maxTokens: max, onToken: (x) => { out += x.length; } });
  const sent = sequence.nextTokenIndex - out;
  session.dispose({ disposeSequence: false });
  return { text: text.trim(), sent, out };
}

http.createServer((req, res) => {
  let body = '';
  req.on('data', (d) => { body += d; });
  req.on('end', () => {
    queue = queue.then(() => answer(JSON.parse(body))).then((r) => res.end(JSON.stringify(r)), (e) => { res.statusCode = 500; res.end(String(e)); });
  });
}).listen(Number(port), '127.0.0.1', () => console.log('ready'));
