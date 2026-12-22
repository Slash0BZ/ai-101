import { useState } from 'preact/hooks';
import data from '../../data/part4/parts.json';

const PARTS = [
  { id: 'role', name: 'A role' },
  { id: 'rules', name: 'The rules' },
  { id: 'examples', name: 'Three examples' },
  { id: 'format', name: 'The answer format' },
];
const MARK = { ok: '\u2713', buried: '~', wrong: '\u2715' };

export default function PromptParts() {
  const [on, setOn] = useState([0, 0, 0, 0]);
  const [at, setAt] = useState(null);
  const runs = data.runs[on.join('')];
  const count = (k) => runs.filter((r) => r.s === k).length;
  const text = [on[0] ? data.text.role : null, data.text.task, ...['rules', 'examples', 'format'].map((k, i) => (on[i + 1] ? data.text[k] : null))];
  return (
    <figure class="lab not-content">
      <div class="p4-switches four">
        {PARTS.map((p, i) => <button type="button" key={p.id} aria-pressed={!!on[i]} onClick={() => setOn(on.map((v, k) => (k === i ? 1 - v : v)))}><span class="p4-box" aria-hidden="true" /><b>{p.name}</b></button>)}
      </div>
      <div class="p4-prompt">
        {text.map((t, i) => t && <p key={i} class={i === 1 ? '' : 'added'}>{t}</p>)}
        <p>Message: <mark>{at === null ? '{message}' : data.messages[at].text}</mark>{'\n'}Desk:</p>
      </div>
      <div class="lab-top"><p class="p4-score" aria-live="polite"><strong>{count('ok')}</strong> of 12 usable</p>
        <p class="legend"><span><b class="p4-m ok">{MARK.ok}</b>Right</span><span><b class="p4-m buried">{MARK.buried}</b>Right, but wrapped in extra text</span><span><b class="p4-m wrong">{MARK.wrong}</b>Wrong desk</span></p></div>
      <ul class="p4-sorted">
        {data.messages.map((m, i) => (
          <li key={i}><button type="button" aria-expanded={at === i} onClick={() => setAt(at === i ? null : i)}>
            <b class={`p4-m ${runs[i].s}`} role="img" aria-label={{ ok: 'Right', buried: 'Right, but wrapped in extra text', wrong: 'Wrong desk' }[runs[i].s]}>{MARK[runs[i].s]}</b>
            <span>{m.text}{at === i && <small>Belongs to {m.desk}. The model wrote: <em>{runs[i].a}</em></small>}</span>
          </button></li>
        ))}
      </ul>
      <figcaption>Tap a message to read what the model wrote.</figcaption>
    </figure>
  );
}
