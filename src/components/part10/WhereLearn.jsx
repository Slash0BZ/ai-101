import { useState } from 'preact/hooks';

const PLACES = [
  { id: 'context', label: 'The conversation', how: 'The correction stays in the context window until the chat ends.' },
  { id: 'notes', label: 'A notes file', how: 'The assistant writes it down, and reads the file at the start of each chat.' },
  { id: 'harness', label: 'The instructions', how: 'You change the shared prompt, a skill or a tool, test it and release it.' },
  { id: 'weights', label: 'The weights', how: 'You train the model on the correction, so it becomes part of the model.' },
];
const ASK = [
  ['Used in the next message', { context: 1, notes: 1, harness: 1, weights: 0 }, { weights: 'Only after a training run' }],
  ['Still there tomorrow', { context: 0, notes: 1, harness: 1, weights: 1 }, {}],
  ['Helps every student', { context: 0, notes: 0, harness: 1, weights: 1 }, { notes: 'Only this student, unless notes are shared' }],
  ['You can read what was learned', { context: 1, notes: 1, harness: 1, weights: 0 }, { weights: 'It is spread over billions of numbers' }],
  ['You can undo exactly this', { context: 1, notes: 1, harness: 1, weights: 0 }, { weights: 'Only by going back to the old model' }],
  ['Costs no extra tokens per request', { context: 0, notes: 0, harness: 0, weights: 1 }, {}],
];

export default function WhereLearn() {
  const [id, setId] = useState('context');
  const p = PLACES.find((x) => x.id === id);
  return (
    <figure class="lab not-content">
      <div class="chat"><p class="says">The library is open all night now, because finals started.</p></div>
      <p class="case">Where should the assistant keep that?</p>
      <div class="kinds stages" role="group" aria-label="Where to keep it">{PLACES.map((x) => <button type="button" key={x.id} class={x.id === id ? 'is-right' : ''} aria-pressed={x.id === id} onClick={() => setId(x.id)}>{x.label}</button>)}</div>
      <p>{p.how}</p>
      <ul class="p10-checks" aria-live="polite">{ASK.map(([q, a, note]) => <li key={q} class={a[id] ? 'ok' : 'no'}><i aria-hidden="true">{a[id] ? '\u2713' : '\u2715'}</i><span>{q}<b class="sr-only">{a[id] ? ': yes' : ': no'}</b>{note[id] && <small>{note[id]}</small>}</span></li>)}</ul>
    </figure>
  );
}
