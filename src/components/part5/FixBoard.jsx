import { useState } from 'preact/hooks';
import data from '../../data/part5/log.json';
import { Checks, Rule } from './Rule.jsx';

const { checks, questions, fixes } = data;
const STATES = { kept: 'Still good', fixed: 'Fixed', broke: 'Broken by the change', bad: 'Still bad' };
const state = (q, f) => (q.runs.base.ok ? (q.runs[f].ok ? 'kept' : 'broke') : q.runs[f].ok ? 'fixed' : 'bad');
const MARK = { kept: '\u2713', fixed: '+', broke: '!', bad: '\u2715' };

/** Rerun all 40 tests after one change and see what it fixed and what it broke. */
export default function FixBoard() {
  const [f, setF] = useState(null);
  const [id, setId] = useState(null);
  const fix = fixes.find((x) => x.id === f);
  const of = (s) => questions.filter((q) => state(q, f) === s).length;
  const base = questions.filter((q) => q.runs.base.ok).length;
  const choose = (v) => { setF(v); setId((questions.find((q) => state(q, v) === 'broke') ?? questions.find((q) => state(q, v) === 'fixed'))?.id ?? questions[0].id); };
  const q = questions.find((x) => x.id === id);
  return (
    <figure class="lab not-content">
      <p class="case">The assistant gives {base} good answers out of 40. Change one thing and run all 40 again.</p>
      <div class="kinds stages" role="group" aria-label="Change">{fixes.map((x) => <button type="button" key={x.id} class={x.id === f ? 'is-right' : ''} aria-pressed={x.id === f} onClick={() => choose(x.id)}>{x.name}<small>{x.about}</small></button>)}</div>
      {fix && <>
        <p class="p5-score" aria-live="polite"><strong>{base} <span aria-label="to">&rarr;</span> {questions.filter((x) => x.runs[f].ok).length}</strong> {of('fixed')} fixed, {of('broke')} broken</p>
        <div class="p5-tests" role="group" aria-label="The 40 tests">{questions.map((x) => { const s = state(x, f); return <button type="button" key={x.id} class={`p5-${s}`} aria-pressed={x.id === id} aria-label={`${x.q}: ${STATES[s]}`} onClick={() => setId(x.id)}>{MARK[s]}</button>; })}</div>
        <p class="p5-key">{Object.entries(STATES).map(([k, v]) => <span key={k}><i class={`p5-${k}`}>{MARK[k]}</i>{v}</span>)}</p>
        <div class="sample">
          <p class="case">{STATES[state(q, f)]}</p>
          <p class="ask">{q.q}</p>
          <Rule q={q} />
          <p class={`check ${q.runs.base.ok ? '' : 'no'}`}><span>{q.runs.base.ok ? '\u2713' : '\u2715'}</span><span class="grow"><strong>Before:</strong> {q.runs.base.text}{q.runs.base.why && <small class="p5-why">{q.runs.base.why}</small>}</span></p>
          <p class={`check ${q.runs[f].ok ? '' : 'no'}`}><span>{q.runs[f].ok ? '\u2713' : '\u2715'}</span><span class="grow"><strong>After:</strong> {q.runs[f].text}</span></p>
          <Checks names={checks} run={q.runs[f]} />
        </div>
      </>}
    </figure>
  );
}
