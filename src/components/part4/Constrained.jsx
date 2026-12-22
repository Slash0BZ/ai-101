import { useState } from 'preact/hooks';
import { pct } from '../ui.jsx';
import data from '../../data/part4/steps.json';

const vis = (t) => t.replace(/\n/g, '\u21b5').replace(/ /g, '\u00b7');

export default function Constrained() {
  const [i, setI] = useState(0);
  const end = i >= data.steps.length;
  const s = data.steps[Math.min(i, data.steps.length - 1)];
  const next = data.steps.findIndex((x, k) => k > i && x.rank > 0);
  const blocked = data.steps.slice(0, i).filter((x) => x.rank > 0).length;
  return (
    <figure class="lab not-content">
      <div class="lab-top"><p class="case">{end ? 'Finished' : `Token ${i + 1} of ${data.steps.length}`}</p>
        <div class="lab-actions"><button type="button" onClick={() => setI(0)} disabled={i === 0}>Start over</button></div></div>
      <p class="says">{data.message}</p>
      <pre class="p4-code tall">{data.steps.slice(0, i).map((x, k) => <span key={k} class={x.rank > 0 ? 'forced' : ''}>{x.pick}</span>)}<span class="p4-caret" /></pre>
      {!end ? <>
        <p class="sub">What the model wants to write next</p>
        <div class="bars">{s.top.map((x, k) => (
          <div key={k} class={`bar ${x.ok ? (x.t === s.pick ? 'on' : '') : 'p4-out'}`}><code>{vis(x.t)}</code><span class="track"><span style={{ width: `${x.p * 100}%` }} /></span><b>{x.ok ? pct(x.p) : 'ruled out'}</b></div>
        ))}</div>
        {s.rank >= s.top.length && <p class="sub">The first allowed token, <code>{vis(s.pick)}</code>, was number {s.rank + 1} on the model’s list.</p>}
      </> : <p><strong>Valid from the first character to the last.</strong> At {blocked} of {data.steps.length} steps the schema overruled the model’s first choice. Everywhere else the model wrote what it wanted.</p>}
      <div class="lab-foot">
        <button type="button" class="go" onClick={() => setI(i + 1)} disabled={end}>Next token</button>
        <button type="button" class="go" onClick={() => setI(next < 0 ? data.steps.length : next)} disabled={end}>{next < 0 ? 'Skip to the end' : 'Skip to the next veto'}</button>
        {!end && <p aria-live="polite">{s.rank > 0 ? <>The first choice does not fit the schema, so <code>{vis(s.pick)}</code> is written instead.</> : 'The first choice fits the schema.'}</p>}
      </div>
    </figure>
  );
}
