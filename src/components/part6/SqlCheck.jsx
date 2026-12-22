import { useState } from 'preact/hooks';
import data from '../../data/part6/sql.json';

/** Six real queries. The reader decides whether the answer can be trusted. */
export default function SqlCheck() {
  const [n, setN] = useState(0);
  const [pick, setPick] = useState(null);
  const c = data.cases[n];
  const good = pick === (c.ok ? 'send' : 'stop');
  return (
    <figure class="lab not-content">
      <div class="lab-top"><p class="case">Query {n + 1} of {data.cases.length}</p></div>
      <p class="tape small">{c.q}</p>
      <pre class="typed p6-sql">{c.sql}</pre>
      <p class="p6-result"><span>Result</span><b>{c.result}</b></p>
      <details class="p6-schema"><summary>What the model knew about the tables</summary><pre class="typed">{data.schema}{c.notes ? `\n\n${data.notes}` : ''}</pre></details>
      <div class="kinds pair" role="group" aria-label="Your decision">
        {[['send', 'Send this answer'], ['stop', 'Stop, the query is wrong']].map(([k, label]) => <button type="button" key={k} disabled={pick !== null} class={pick ? (k === (c.ok ? 'send' : 'stop') ? 'is-right' : k === pick ? 'is-wrong' : '') : ''} onClick={() => setPick(k)}>{label}</button>)}
      </div>
      {pick && <div class="lab-foot"><p aria-live="polite"><strong>{good ? 'Right.' : c.ok ? 'This one was fine.' : `The true answer is ${c.gold}.`}</strong> {good && !c.ok && `The true answer is ${c.gold}. `}{c.why}</p>
        <button type="button" class="go" onClick={() => { setN((n + 1) % data.cases.length); setPick(null); }}>{n === data.cases.length - 1 ? 'Start again' : 'Next query'}</button></div>}
    </figure>
  );
}
