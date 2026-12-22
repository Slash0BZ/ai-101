import { useState } from 'preact/hooks';

/** Several needs side by side. The reader gives each one a kind, then checks them all at once. */
export default function Match({ kinds, cases }) {
  const [mine, setMine] = useState({});
  const [checked, setChecked] = useState(false);
  const left = cases.length - Object.keys(mine).length;
  const right = cases.filter((c, i) => mine[i] === c.kind).length;
  const name = (id) => kinds.find((k) => k.id === id).label;
  return (
    <figure class="lab p7-fig not-content">
      <dl class="p7-kinds">{kinds.map((k) => <div key={k.id}><dt>{k.label}</dt><dd>{k.hint}</dd></div>)}</dl>
      <ol class="p7-match">
        {cases.map((c, i) => (
          <li key={c.text}>
            <p>{c.text}</p>
            {checked
              ? <p class={`check ${mine[i] === c.kind ? '' : 'no'}`}><span aria-hidden="true">{mine[i] === c.kind ? '\u2713' : '\u2715'}</span><span class="grow"><strong>{name(c.kind)}.</strong> {c.why}</span></p>
              : <div class="seg" role="group" aria-label={c.text}>{kinds.map((k) => <button type="button" key={k.id} aria-pressed={mine[i] === k.id} onClick={() => setMine({ ...mine, [i]: k.id })}>{k.label}</button>)}</div>}
          </li>
        ))}
      </ol>
      <div class="lab-foot">
        {checked ? <button type="button" class="go" onClick={() => { setMine({}); setChecked(false); }}>Start again</button>
          : <button type="button" class="go" disabled={left > 0} onClick={() => setChecked(true)}>Check all {cases.length}</button>}
        <p aria-live="polite">{checked ? `${right} of ${cases.length} right.` : left ? `${left} still to choose.` : 'Ready to check.'}</p>
      </div>
    </figure>
  );
}
