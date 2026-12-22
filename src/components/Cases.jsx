import { useState } from 'preact/hooks';

/** A run of short cases. The reader names the kind of problem, then sees why. */
export default function Cases({ kinds, cases, ask, label }) {
  const [n, setN] = useState(0);
  const [pick, setPick] = useState(null);
  const c = cases[n];
  return (
    <figure class="lab not-content">
      <p class="case">Case {n + 1} of {cases.length}</p>
      {c.body}
      <p class="case">{ask}</p>
      <div class="kinds stages" role="group" aria-label={label}>
        {kinds.map((k) => <button type="button" key={k.id} disabled={pick !== null} class={pick ? (k.id === c.kind ? 'is-right' : k.id === pick ? 'is-wrong' : '') : ''} onClick={() => setPick(k.id)}>{k.label}<small>{k.hint}</small></button>)}
      </div>
      {pick && <div class="lab-foot"><p aria-live="polite"><strong>{pick === c.kind ? 'Right.' : `The answer is \u201c${kinds.find((k) => k.id === c.kind).label}\u201d.`}</strong> {c.why}</p>
        <button type="button" class="go" onClick={() => { setN((n + 1) % cases.length); setPick(null); }}>{n === cases.length - 1 ? 'Start again' : 'Next case'}</button></div>}
    </figure>
  );
}
