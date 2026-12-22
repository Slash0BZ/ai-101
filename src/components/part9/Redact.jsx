import { useState } from 'preact/hooks';
import rows from '../../data/part9/redact.json';
import { Seg } from '../ui.jsx';

/** Splits a message at the marked phrases, so that each can be blacked out. */
function pieces(text, marks) {
  const spans = marks.map((m) => [text.indexOf(m), m.length]).filter(([i]) => i >= 0).sort((a, b) => a[0] - b[0]);
  const out = [];
  let at = 0;
  for (const [i, n] of spans) { if (i < at) continue; out.push([text.slice(at, i), false], [text.slice(i, i + n), true]); at = i + n; }
  return [...out, [text.slice(at), false]].filter(([s]) => s);
}

export default function Redact() {
  const [by, setBy] = useState('patterns');
  const [show, setShow] = useState(false);
  const missed = rows.filter((r) => r[by].verdict === 'missed').length;
  const extra = rows.filter((r) => r[by].verdict === 'extra').length;
  return (
    <figure class="lab not-content">
      <div class="lab-top">
        <Seg label="Who removes the personal data" options={[{ value: 'patterns', label: 'Patterns in code' }, { value: 'model', label: 'A small model' }]} value={by} onChange={(v) => { setBy(v); setShow(false); }} />
        <button type="button" class="go" onClick={() => setShow(!show)}>{show ? 'Hide the check' : 'Check the result'}</button>
      </div>
      <ul class="p9-redact">
        {rows.map((r) => (
          <li key={r.text} class={show ? r[by].verdict : ''}>
            <p>{pieces(r.text, r[by].marks).map(([s, hide], i) => (hide ? <mark key={i} title="Removed">{show ? s : '\u2588'.repeat(Math.min(12, Math.max(4, Math.round(s.length * 0.7))))}</mark> : <span key={i}>{s}</span>))}</p>
            {show && r[by].verdict !== 'fine' && <small>{r[by].note}</small>}
          </li>
        ))}
      </ul>
      <p aria-live="polite">{show ? <><strong>{missed} of {rows.length} messages still give something private away.</strong> {extra} {extra === 1 ? 'lost' : 'lost'} something harmless that the answer needs.</> : 'Read the messages as a stranger would. What do you still learn about someone?'}</p>
    </figure>
  );
}
