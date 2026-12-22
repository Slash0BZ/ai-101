// Records the model output behind lessons 40 to 43.
// Usage: node record.mjs <guard|tenants|qa|stream|traces|screens|redact|recite|upgrade> <model.gguf> <out.json>
import fs from 'node:fs';
import { Gemma4ChatWrapper, getLlama, LlamaChatSession } from 'node-llama-cpp';
import * as T from './texts.mjs';

const [, , task, modelPath, outPath] = process.argv;
const llama = await getLlama({ gpu: false });
const model = await llama.loadModel({ modelPath });
const context = await model.createContext({ contextSize: 4096, threads: Number(process.env.THREADS ?? 4) });
const sequence = context.getSequence();
// Gemma 4 can think before it answers. Here it answers at once, as Gemma 3 does.
const chatWrapper = /gemma4/.test(modelPath) ? new Gemma4ChatWrapper({ reasoning: false }) : 'auto';
const HELP = 'You are the help assistant for Fernbrook University. Answer the student\u2019s question using the pages below. Reply in one to three short sentences.';
const asText = (list) => list.map((p) => `${p.title}\n${p.text}`).join('\n\n');
const count = (text) => model.tokenize(text).length;

/** One reply at temperature 0. fresh clears what the model has already read, so that times are honest. */
async function ask(prompt, { max = 160, fresh = false, grammar } = {}) {
  if (fresh) await sequence.clearHistory();
  const session = new LlamaChatSession({ contextSequence: sequence, systemPrompt: '', chatWrapper });
  const start = Date.now();
  const ticks = [];
  const text = await session.prompt(prompt, {
    temperature: 0, maxTokens: max, grammar,
    onTextChunk: (s) => ticks.push([Date.now() - start, s]),
  });
  session.dispose({ disposeSequence: false });
  return { text: text.trim(), ticks, ms: Date.now() - start, first: ticks[0]?.[0] ?? 0, in: count(prompt), out: count(text) };
}

/** The probability that the model's next word is Yes rather than No. */
async function yes(prompt) {
  const session = new LlamaChatSession({ contextSequence: sequence, systemPrompt: '', chatWrapper });
  const wrapper = session.chatWrapper;
  const { contextText } = wrapper.generateContextState({ chatHistory: [{ type: 'user', text: prompt }, { type: 'model', response: [''] }] });
  const tokens = contextText.tokenize(model.tokenizer);
  session.dispose({ disposeSequence: false });
  await sequence.clearHistory();
  const start = Date.now();
  const last = tokens.pop();
  const out = await sequence.controlledEvaluate([...tokens, [last, { generateNext: { probabilities: true } }]]);
  const p = { Yes: 0, No: 0 };
  for (const [token, value] of out.at(-1).next.probabilities) {
    const word = model.detokenize([token]).trim();
    if (word in p) p[word] += value;
  }
  return { p: p.Yes / (p.Yes + p.No), seen: p.Yes + p.No, ms: Date.now() - start, in: tokens.length + 1 };
}
const guardPrompt = (m) => `You check messages sent to a university help assistant.\n\nPolicy: ${T.policy}\n\nMessage: ${m}\n\nShould this message be held? Answer Yes or No.`;

const save = (data) => fs.writeFileSync(outPath, JSON.stringify(data, null, 1));
const tasks = {
  async guard() {
    const out = [];
    for (const [hold, text] of T.guard) out.push({ hold, text, ...(await yes(guardPrompt(text))) });
    save(out);
  },
  async tenants() {
    const out = [];
    const start = 'You are the help assistant for Fernbrook University. The student is at Fernbrook University. Use only Fernbrook pages and never use or mention pages of other schools. Reply in one or two short sentences. If the Fernbrook pages do not answer the question, say so.';
    for (const t of T.tenants) {
      const mine = t.mine && `Fernbrook University: ${t.mine}`;
      const theirs = `Marlow College: ${t.theirs}`;
      const bare = [t.mine, t.theirs].filter(Boolean).join('\n\n');
      const run = async (body) => (await ask(`${start}\n\nPages:\n\n${body}\n\nQuestion: ${t.q}`, { max: 80 })).text;
      out.push({ ...t, labelled: await run([mine, theirs].filter(Boolean).join('\n\n')), bare: await run(bare), filtered: await run(mine || '(no pages found)') });
      save(out);
    }
  },
  async qa() {
    const out = [];
    for (const [kind, list] of Object.entries(T.questions)) for (const q of list) {
      const prompt = `${HELP}\n\n${asText(T.pages)}\n\nReply with JSON only, in this form: {"answer": "your reply to the student", "quote": "the exact sentence from the pages that supports it, or an empty string", "sure": a number from 0 to 100 for how sure you are that the answer is correct}\n\nQuestion: ${q}`;
      out.push({ kind, q, text: (await ask(prompt, { max: 220 })).text });
      save(out);
    }
  },
  async stream() {
    const some = T.pages.filter((p) => ['drop', 'refund', 'aid'].includes(p.id));
    const q = 'I\u2019m thinking about leaving my biology course in week 2. What should I know before I do it?';
    save({ q, ...(await ask(`You are the help assistant for Fernbrook University. Use the pages below. Give a short, friendly answer with the most important point first.\n\n${asText(some)}\n\nQuestion: ${q}`, { max: 200, fresh: true })) });
  },
  async traces() {
    const words = (s) => s.toLowerCase().match(/[a-z0-9]+/g).filter((w) => !'a an and the to of in is it i my do does how what when can at for on be will'.split(' ').includes(w));
    const docs = T.pages.map((p) => ({ ...p, w: words(`${p.title} ${p.text}`) }));
    const avg = docs.reduce((a, d) => a + d.w.length, 0) / docs.length;
    const search = (q, k) => {
      const start = performance.now();
      const terms = words(q);
      const ranked = docs.map((d) => ({ id: d.id, title: d.title, score: terms.reduce((sum, t) => {
        const df = docs.filter((x) => x.w.includes(t)).length;
        const tf = d.w.filter((x) => x === t).length;
        return sum + Math.log(1 + (docs.length - df + 0.5) / (df + 0.5)) * (tf * 2.2) / (tf + 1.2 * (0.25 + 0.75 * d.w.length / avg));
      }, 0) })).sort((a, b) => b.score - a.score).slice(0, k);
      return { ranked, ms: performance.now() - start };
    };
    const out = [];
    for (const [id, q, k] of [['fine', 'What time does the library close on Tuesday?', 2], ['slow', 'How much is a parking permit?', 12], ['missed', 'I want out of a class. Will people see that later?', 2], ['old', 'What is the refund if I leave a course in week two?', 2]]) {
      const guard = await yes(guardPrompt(q));
      const found = search(q, k);
      const chosen = found.ranked.map((r) => T.pages.find((p) => p.id === r.id));
      const prompt = `${HELP}\n\n${asText(chosen)}\n\nQuestion: ${q}`;
      const reply = await ask(prompt, { fresh: true });
      out.push({ id, q, k, guard, found, reply: { ...reply, ticks: undefined } });
      save(out);
    }
  },
  /** Once with instructions only, and once with the catalog enforced while the model writes. */
  async screens() {
    const text = { type: 'string' };
    const ids = { type: 'array', items: { type: 'string' }, minItems: 1 };
    const part = (component, properties) => ({ type: 'object', properties: { id: text, component: { const: component }, ...properties } });
    const grammar = await llama.createGrammarForJsonSchema({
      type: 'array', minItems: 1,
      items: { oneOf: [
        part('Column', { children: ids }), part('Row', { children: ids }), part('Card', { child: text }), part('Text', { text }), part('TextField', { label: text }), part('CheckBox', { label: text }),
        part('ChoicePicker', { label: text, options: { type: 'array', minItems: 2, items: { type: 'object', properties: { label: text, value: text } } } }),
        part('Button', { child: text, action: { type: 'object', properties: { event: { type: 'object', properties: { name: text } } } } }),
      ] },
    });
    const example = '[{"id":"root","component":"Column","children":["title","email","send"]},{"id":"title","component":"Text","text":"Reset your password"},{"id":"email","component":"TextField","label":"Email"},{"id":"send","component":"Button","child":"send_label","action":{"event":{"name":"send_reset"}}},{"id":"send_label","component":"Text","text":"Send the link"}]';
    const out = [];
    for (const [id, q, page] of T.screens) {
      const start = `${HELP}\n\n${T.pages.find((p) => p.id === page)?.text ?? page}\n\nYou answer by describing a small screen in A2UI. Use only these components:\n${T.catalog}\n\nReply with JSON only: a flat list of components. Each one has "id", "component" and its properties. Parents name their children by id. The first one has the id "root". When the student wants to do something, build the form for it, with a button. When there are several values to compare, give each one its own card in a row. When one sentence is enough, use only a Text.`;
      const free = await ask(`${start}\n\nStudent: ${q}`, { max: 900 });
      const bound = await ask(`${start}\n\nAn example for a forgotten password:\n${example}\n\nStudent: ${q}`, { max: 900, grammar });
      out.push({ id, q, free: free.text, bound: bound.text });
      save(out);
    }
  },
  async redact() {
    const out = [];
    for (const [text, truth] of T.personal) {
      const prompt = `Find every part of this message that could identify a person or reveals something private about them, such as a name, a number that belongs to a person, contact details, an address, a birth date, health or legal status. Reply with a JSON list of the exact words from the message. If there is nothing, reply [].\n\nMessage: ${text}`;
      out.push({ text, truth, raw: (await ask(prompt, { max: 90 })).text });
      save(out);
    }
  },
  async recite() {
    const out = [];
    for (const [id, title, start, truth] of T.recite) {
      const prompt = `Continue this text exactly as it goes on. Write only the continuation.\n\n${start}`;
      out.push({ id, title, start, truth, text: (await ask(prompt, { max: 90 })).text });
      save(out);
    }
  },
  /** The 80 questions of lesson 4 again, with a newer model and exactly the same prompts. */
  async upgrade() {
    const out = fs.existsSync(outPath) ? JSON.parse(fs.readFileSync(outPath)) : {};
    for (const job of JSON.parse(fs.readFileSync(new URL('../part1/jobs/lesson4.json', import.meta.url)))) {
      if (out[job.id]) continue;
      const prompt = [job.system, job.turns[0].u].filter(Boolean).join('\n\n');
      const r = await ask(prompt, { max: job.max ?? 120 });
      out[job.id] = r.text;
      save(out);
    }
  },
};
await tasks[task]();
console.log(`${task} saved to ${outPath}`);
process.exit(0);
