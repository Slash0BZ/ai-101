import { useState } from 'preact/hooks';
import data from '../../data/part5/log.json';
import { Checks, Rule } from './Rule.jsx';

const { causes, checks, questions } = data;
const TRACES = data.traces.map((id) => questions.find((q) => q.id === id));

/** Read recorded traces, name the first thing that went wrong, and watch the notes add up. */
export default function TraceReader() {
  const [n, setN] = useState(0);
  const [picks, setPicks] = useState({});
  const [all, setAll] = useState(false);
  const c = TRACES[n];
  const pick = picks[c.id];
  const read = all ? questions : TRACES.filter((x) => picks[x.id]);
  const count = (id) => read.filter((x) => x.cause === id).length;
  const most = Math.max(4, ...causes.map((x) => count(x.id)));
  const done = TRACES.every((x) => picks[x.id]);
  return (
    <figure class="lab not-content">
      <div class="lab-top"><p class="case">Trace {n + 1} of {TRACES.length}</p>
        <div class="lab-actions"><button type="button" disabled={n === 0} onClick={() => setN(n - 1)}>Back</button><button type="button" disabled={n === TRACES.length - 1} onClick={() => setN(n + 1)}>Next</button></div></div>
      <ol class="p5-trace">
        <li><h4>Question <span>Tuesday, October 6, {c.time}</span></h4><p class="p5-ask">{c.q}</p></li>
        <li><h4>Search <span>the two best passages</span></h4>
          {c.found.map((f, i) => <details key={`${c.id}${i}`} open><summary><b>{f.title}</b> <span>score {f.score.toFixed(2)}</span></summary><p>{f.text}</p></details>)}</li>
        <li><h4>Answer</h4><p class="p5-ask p5-said">{c.runs.base.text}</p></li>
      </ol>
      <p class="case">What went wrong first?</p>
      <div class="kinds p5-causes" role="group" aria-label="What went wrong first">
        {causes.map((k) => <button type="button" key={k.id} disabled={!!pick} class={pick ? (k.id === c.cause ? 'is-right' : k.id === pick ? 'is-wrong' : '') : ''} onClick={() => setPicks({ ...picks, [c.id]: k.id })}>{k.label}</button>)}
      </div>
      {pick && <div class="p5-verdict"><Rule q={c} /><Checks names={checks} run={c.runs.base} /></div>}
      {pick && <div class="lab-foot"><p aria-live="polite"><strong>{pick === c.cause ? 'We agree.' : `We wrote \u201c${causes.find((k) => k.id === c.cause).label}\u201d.`}</strong> {c.note || 'It passes all three checks.'}</p>
        {n < TRACES.length - 1 && <button type="button" class="go" onClick={() => setN(n + 1)}>Next trace</button>}</div>}
      {read.length > 0 && <div class="p5-tally">
        <p class="case">{all ? 'All 40 traces' : `Our notes on the ${read.length === 1 ? 'one trace' : `${read.length} traces`} you have read`}</p>
        {causes.map((k) => <div class="bar" key={k.id}><span>{k.label}</span><span class="track"><span style={{ width: `${(count(k.id) / (all ? questions.length : most)) * 100}%` }} /></span><b>{count(k.id)}</b></div>)}
        {!all && <button type="button" class="go" onClick={() => setAll(true)}>{done ? 'Add the other 30' : 'Skip ahead and count all 40'}</button>}
      </div>}
    </figure>
  );
}
