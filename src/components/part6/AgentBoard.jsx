import { useState } from 'preact/hooks';
import data from '../../data/part6/agent.json';
import search from '../../data/part6/search.json';

const WAYS = [
  { id: 'once', name: 'Search once', about: 'One search with the question as typed, three passages.' },
  { id: 'loop', name: 'Search in a loop', about: 'The model chooses each search, up to six.' },
  { id: 'all', name: 'Send everything', about: `All ${data.open} passages a student may read, no search.` },
];
const P = search.passages;
const mean = (w) => Math.round(data.rows.reduce((n, r) => n + r[w].sent, 0) / data.rows.length);
const score = (w) => data.rows.filter((r) => r[w].ok).length;

function Passages({ ids, need }) {
  return <ul class="p6-found">{ids.map((i) => <li key={i} class={need.includes(i) ? 'need' : ''}><strong>{P[i].title}.</strong> {P[i].t}</li>)}</ul>;
}

export default function AgentBoard() {
  const [[way, n], setCell] = useState(['once', 0]);
  const [at, setAt] = useState(1);
  const r = data.rows[n];
  const run = r[way];
  const steps = run.steps ?? [];
  const over = way !== 'loop' || at > steps.length;
  const go = (w, i) => { setCell([w, i]); setAt(1); };
  return (
    <figure class="lab not-content">
      <div class="p6-ways">
        <div class="p6-ways-head"><span>Ten questions, one square each</span><span>Right</span><span>Tokens read</span></div>
        {WAYS.map((w) => (
          <div class="p6-ways-row" key={w.id}>
            <b>{w.name}</b>
            <div class="p6-dots p6-ten" role="group" aria-label={w.name}>{data.rows.map((x, i) => <button type="button" key={x.id} title={x.q} aria-pressed={way === w.id && n === i} aria-label={`${w.name}: ${x.q} ${x[w.id].ok ? 'Right' : 'Not right'}`} class={x[w.id].ok ? 'ok' : ''} onClick={() => go(w.id, i)} />)}</div>
            <output>{score(w.id)}</output><output class="p6-small">{mean(w.id).toLocaleString('en-US')}</output>
          </div>
        ))}
      </div>
      <label class="pick">Student question
        <select value={n} onChange={(e) => go(way, Number(e.currentTarget.value))}>{data.rows.map((x, i) => <option value={i} key={x.id}>{x.q}</option>)}</select>
      </label>
      <p class="sub"><strong>{WAYS.find((w) => w.id === way).name}.</strong> {WAYS.find((w) => w.id === way).about}{r.need.length > 0 && way !== 'all' && ' Yellow marks a passage the answer needs.'}</p>
      {way === 'once' && <Passages ids={run.seen} need={r.need} />}
      {way === 'loop' && steps.slice(0, at).map((s, i) => (
        <div class="p6-step" key={`${n}-${i}`}>
          <p class="p6-query"><span>Search {i + 1}</span><code>{s.q}</code></p>
          <Passages ids={s.seen} need={r.need} />
        </div>
      ))}
      {way === 'loop' && at <= steps.length && <button type="button" class="go p6-next" onClick={() => setAt(at + 1)}>{at === steps.length ? 'See the answer' : 'Next step'}</button>}
      {over && <div class="p6-end" aria-live="polite"><p class="tape small">{run.text}</p>
        <p class="sub"><strong>A right answer:</strong> {r.rule}</p>
        <p class={`check ${run.ok ? 'yes' : 'no'}`}><span aria-hidden="true">{run.ok ? '✓' : '✕'}</span><span class="grow">{run.note} It read {run.sent.toLocaleString('en-US')} tokens.</span></p></div>}
    </figure>
  );
}
