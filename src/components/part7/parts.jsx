import { useState } from 'preact/hooks';

/** Ten small marks, one per run. `on` is what the filled ones mean. */
export function Dots({ n, of = 10, on }) {
  return <span class="p7-dots" role="img" aria-label={`${n} of ${of} ${on}`}>{Array.from({ length: of }, (_, i) => <i key={i} class={i < n ? 'on' : ''} />)}</span>;
}

export function Switch({ label, hint, on, onChange, disabled }) {
  return (
    <button type="button" class="p7-switch" role="switch" aria-checked={on} disabled={disabled} onClick={() => onChange(!on)}>
      <i /><span>{label}{hint && <small>{hint}</small>}</span>
    </button>
  );
}

export const callText = (c) => `${c.name}(${Object.entries(c.args || {}).map(([k, v]) => `${k}: ${JSON.stringify(v).replace(/(\\n)+/g, ' ')}`).join(', ')})`;

/** A recorded run, step by step. `upTo` limits how many entries are shown. */
export function Trace({ steps, answer, upTo = Infinity }) {
  const rows = entries(steps, answer).slice(0, upTo);
  return (
    <ol class="p7-trace">
      {rows.map((r, i) => (
        <li key={i} class={`${r.kind} ${i === rows.length - 1 && upTo !== Infinity ? 'new' : ''}`}>
          <b>{{ model: 'Model', tool: 'Tool result', stop: 'Blocked', check: 'Harness', answer: 'Answer' }[r.kind]}</b>
          <div>{r.say && <p>{r.say}</p>}{r.code && <code>{r.code}</code>}{r.text && <p class="res">{r.text}</p>}</div>
        </li>
      ))}
    </ol>
  );
}

/** Turns recorded steps into a flat list of what happened. */
export function entries(steps, answer) {
  const rows = [];
  steps.forEach((s) => {
    if (s.calls.length) {
      s.calls.forEach((c, j) => {
        rows.push({ kind: 'model', say: j ? '' : s.say, code: callText(c) });
        rows.push({ kind: c.blocked ? 'stop' : 'tool', text: c.result });
      });
    } else if (s.checked) {
      rows.push({ kind: 'answer', text: s.say });
      rows.push({ kind: 'check', text: s.checked });
    }
  });
  if (answer) rows.push({ kind: 'answer', text: answer });
  return rows;
}

/** A run of short cases. The reader names each one, then sees why. */
export function Cases({ kinds, cases, ask, label, noun = 'Case' }) {
  const [n, setN] = useState(0);
  const [pick, setPick] = useState(null);
  const c = cases[n];
  return (
    <figure class="lab p7-fig not-content">
      <p class="case">{noun} {n + 1} of {cases.length}</p>
      {c.body || <p class="tape small">{c.text}</p>}
      <p class="case">{ask}</p>
      <div class={`kinds stages${kinds.length === 3 ? ' p7-three' : ''}`} role="group" aria-label={label}>
        {kinds.map((k) => <button type="button" key={k.id} disabled={pick !== null} class={pick ? (k.id === c.kind ? 'is-right' : k.id === pick ? 'is-wrong' : '') : ''} onClick={() => setPick(k.id)}>{k.label}{k.hint && <small>{k.hint}</small>}</button>)}
      </div>
      {pick && <div class="lab-foot"><p aria-live="polite"><strong>{pick === c.kind ? 'Right.' : `The answer is \u201c${kinds.find((k) => k.id === c.kind).label}\u201d.`}</strong> {c.why}</p>
        <button type="button" class="go" onClick={() => { setN((n + 1) % cases.length); setPick(null); }}>{n === cases.length - 1 ? 'Start again' : 'Next one'}</button></div>}
    </figure>
  );
}
