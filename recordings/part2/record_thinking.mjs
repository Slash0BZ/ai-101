// Lesson 10. Let a small reasoning model think about 16 puzzles, then cut its thinking short at several budgets and ask for the answer.
// Usage: node record_thinking.mjs ../models/qwen3-1.7b.gguf budget|vote|split out.json
import fs from 'node:fs';
import { getLlama, LlamaCompletion } from 'node-llama-cpp';

const [, , modelPath, mode, outPath] = process.argv;
const BUDGETS = [0, 100, 300, 600, 1200];
const PARALLEL = 4;
const llama = await getLlama({ gpu: false });
const model = await llama.loadModel({ modelPath, vocabOnly: mode === 'split' });
const context = mode !== 'split' && await model.createContext({ contextSize: 3072, sequences: PARALLEL, threads: 4 });
const puzzles = JSON.parse(fs.readFileSync('jobs/puzzles.json'));
const out = fs.existsSync(outPath) ? JSON.parse(fs.readFileSync(outPath)) : {};
const save = () => fs.writeFileSync(outPath, JSON.stringify(out, null, 1));
const ask = (q, start) => `<|im_start|>user\n${q}<|im_end|>\n<|im_start|>assistant\n<think>\n${start}`;
const number = (s) => { const m = s.replace(/,/g, '').match(/-?\d+(\.\d+)?/); return m ? Number(m[0]) : null; };

async function work(todo, job) {
  await Promise.all([...Array(PARALLEL)].map(async () => {
    const sequence = context.getSequence();
    const writer = new LlamaCompletion({ contextSequence: sequence });
    const write = (text, options) => writer.generateCompletion(model.tokenize(text, true), options);
    while (todo.length) await job(todo.shift(), write);
  }));
}

if (mode === 'budget') {
  await work(puzzles.filter((p) => !out[p.id]), async (p, write) => {
    const text = await write(ask(p.q, ''), { temperature: 0, maxTokens: 1200 });
    const end = text.indexOf('</think>');
    const thought = end < 0 ? text : text.slice(0, end);
    const tokens = model.tokenize(thought);
    const runs = [];
    // Longest first, so that the text the model has already read is reused.
    for (const b of BUDGETS.toReversed()) {
      const kept = model.detokenize(tokens.slice(0, b));
      const said = await write(`${ask(p.q, kept)}\n</think>\n\nThe answer is **`, { temperature: 0, maxTokens: 10 });
      runs.unshift({ budget: b, used: Math.min(b, tokens.length), said: said.split('\n')[0], answer: number(said) });
    }
    out[p.id] = { finished: end >= 0, tokens: tokens.length, thought, runs };
    save();
    console.log(p.id, p.a, tokens.length, end >= 0, runs.map((r) => r.answer).join(' '));
  });
} else if (mode === 'split') {
  // Add the pieces of each thought between one budget and the next, for the figure.
  for (const r of Object.values(out)) {
    const tokens = model.tokenize(r.thought);
    r.parts = BUDGETS.slice(0, -1).map((b, i) => model.detokenize(tokens.slice(b, BUDGETS[i + 1])));
  }
  save();
} else {
  // The same question many times, with the visible working but no separate thinking. The last number is the vote.
  const todo = ['seats', 'digits', 'divisible', 'calendar'].flatMap((id) => [...Array(15).keys()].map((i) => ({ ...puzzles.find((p) => p.id === id), i })));
  await work(todo.filter((t) => !out[t.id]?.[t.i]), async (p, write) => {
    const text = await write(`<|im_start|>user\n${p.q} Work it out briefly, then finish with "Answer:" and the number.<|im_end|>\n<|im_start|>assistant\n<think>\n\n</think>\n\n`, { temperature: 0.8, seed: 500 + p.i, maxTokens: 420 });
    (out[p.id] ??= [])[p.i] = { text, answer: number(text.split(/Answer:?/i).at(-1).replace(/[*\\a-z{(]/gi, ' ')) };
    save();
  });
  for (const [id, runs] of Object.entries(out)) console.log(id, puzzles.find((p) => p.id === id).a, runs.map((r) => r.answer).join(' '));
}
process.exit(0);
