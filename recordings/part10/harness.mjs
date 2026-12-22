// A model that improves its own instructions. Gemma 3 4B sorts messages, reads its mistakes, and proposes a note.
// A note is kept only if the practice score goes up. The held-out score is recorded but never shown to it.
// Usage: node harness.mjs ../models/gemma3-4b.gguf ../out/part10/harness.json
import fs from 'node:fs';
import { getLlama, LlamaChatSession } from 'node-llama-cpp';
const DESKS = ['Records', 'Money', 'Tech', 'Care', 'Front desk'];
const practice = [
  ['How do I add a course after the first week?', 'Records'], ['I need a copy of my transcript', 'Records'], ['Can I retake calculus and replace the grade?', 'Records'], ['I want to change my major', 'Records'],
  ['Why was I charged twice this month?', 'Money'], ['Where do I pay my parking ticket?', 'Money'], ['I lost my scholarship letter, can you resend it?', 'Money'], ['The printer took my credit and printed nothing', 'Money'],
  ['The portal logged me out and rejects my password', 'Tech'], ['The wifi in my room drops every night', 'Tech'], ['The projector in room 12 is broken', 'Tech'], ['I got an email asking for my password, is it real?', 'Tech'],
  ['My roommate plays music at 2 am and I cannot sleep', 'Care'], ['I feel overwhelmed and want to drop everything', 'Care'], ['I have had a fever since Tuesday', 'Care'], ['Someone in my hall is bullying me', 'Care'],
  ['I lost my room key', 'Front desk'], ['I left my jacket in the lecture hall', 'Front desk'], ['How do I book a study room?', 'Front desk'], ['My student card stopped opening the gym door', 'Front desk'],
];
const heldOut = [
  ['Can I still drop chemistry this week?', 'Records'], ['My middle name is wrong on my diploma', 'Records'], ['I want to add a second major', 'Records'], ['How do I appeal a grade?', 'Records'],
  ['When does my refund arrive?', 'Money'], ['I got a fine for a late book, how do I pay it?', 'Money'], ['My meal plan ran out early, can I add more?', 'Money'], ['The laundry machine ate my coins', 'Money'],
  ['I need a new code for two-step login', 'Tech'], ['The screen in the library is flickering', 'Tech'], ['A strange link arrived from the dean, should I click?', 'Tech'], ['The course website will not load', 'Tech'],
  ['My roommate and I are not speaking any more', 'Care'], ['I think I sprained my ankle', 'Care'], ['I have not slept properly for weeks', 'Care'], ['I am homesick and thinking about leaving', 'Care'],
  ['I found a wallet in the canteen', 'Front desk'], ['Where do I pick up a parcel?', 'Front desk'], ['My card will not open the front door', 'Front desk'], ['Can my club reserve the hall on Friday?', 'Front desk'],
];
const [, , modelPath, outPath] = process.argv;
const llama = await getLlama({ gpu: false });
const model = await llama.loadModel({ modelPath });
const seq = (await model.createContext({ contextSize: 2048, threads: Number(process.env.THREADS ?? 4) })).getSequence();
async function ask(u, o) { const s = new LlamaChatSession({ contextSequence: seq, systemPrompt: '' }); const t = await s.prompt(u, o); s.dispose({ disposeSequence: false }); return t.trim(); }
const head = `You sort messages from students. Reply with one of these desks and nothing else: ${DESKS.join(', ')}.`;
const task = (notes, m) => `${head}${notes.length ? `\n\nNotes:\n${notes.map((n) => `- ${n}`).join('\n')}` : ''}\n\nMessage: ${m}`;
async function score(notes, set) { const r = []; for (const [m, d] of set) { const a = await ask(task(notes, m), { temperature: 0, maxTokens: 6 }); r.push({ m, d, a, ok: a.toLowerCase().startsWith(d.toLowerCase()) }); } return r; }
const n = (r) => r.filter((x) => x.ok).length;
let notes = [], best = await score(notes, practice);
const rounds = [{ note: null, kept: true, practice: n(best), heldOut: n(await score(notes, heldOut)), missed: best.filter((x) => !x.ok) }];
console.log(rounds[0].practice, rounds[0].heldOut);
for (let i = 1; i <= Number(process.env.ROUNDS ?? 10); i++) {
  const misses = best.filter((x) => !x.ok); if (!misses.length) break;
  const show = [0, 1, 2].map((k) => misses[(i - 1 + k) % misses.length]).filter((x, k, a) => a.indexOf(x) === k);
  const note = (await ask(`A model sorts student messages to these desks: ${DESKS.join(', ')}. It made these mistakes:\n${show.map((x) => `- "${x.m}" went to ${x.a}. The right desk is ${x.d}.`).join('\n')}\n\nWrite one short general rule, in one sentence, that would prevent mistakes like these. Say which kinds of message go to which desk. Reply with the rule only.`, { temperature: 0.8, seed: 40 + i, maxTokens: 70 })).split('\n')[0].replace(/^[-*"\s]+|["*\s]+$/g, '');
  const trial = await score([...notes, note], practice), held = await score([...notes, note], heldOut), kept = n(trial) > n(best);
  rounds.push({ note, shown: show, kept, practice: n(trial), heldOut: n(held), broke: trial.filter((x, k) => !x.ok && best[k].ok).map(({ m, d, a }) => ({ m, d, a })) });
  console.log(i, kept, n(trial), n(held), note);
  if (kept) { notes.push(note); best = trial; }
  fs.writeFileSync(outPath, JSON.stringify({ rounds, practice: practice.length, heldOut: heldOut.length }, null, 1));
}
process.exit(0);
