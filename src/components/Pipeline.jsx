import { useMemo, useState } from 'preact/hooks';
import rag from '../data/rag.json';
import answers from '../data/rag-answers.json';
import { Seg, Slider } from './ui.jsx';

const doc = Object.fromEntries(rag.docs.map((d) => [d.id, d]));
const SIZES = [{ value: 'small', label: '25 words' }, { value: 'medium', label: '60 words' }, { value: 'large', label: 'Whole page' }];

/** Splits text around the sentence that holds the answer so it can be marked. */
function Marked({ text, evidence }) {
  const hit = evidence.find((e) => text.includes(e));
  if (!hit) return text;
  const [a, b] = text.split(hit);
  return <>{a}<mark>{hit}</mark>{b}</>;
}
function Check({ state, children }) {
  return <p class={`check ${state}`}><span aria-hidden="true">{state === 'yes' ? '\u2713' : state === 'no' ? '\u2715' : '\u2013'}</span>{children}</p>;
}

export default function Pipeline() {
  const [qid, setQid] = useState('saturday');
  const [size, setSize] = useState('small');
  const [k, setK] = useState(1);
  const q = rag.questions.find((x) => x.id === qid);
  const set = rag.sizes[size];
  const ranked = useMemo(() => set.chunks.map((c, i) => ({ ...c, i, s: set.scores[qid][i] })).sort((a, b) => b.s - a.s), [qid, size]);
  const kept = ranked.slice(0, k);
  const keptIds = new Set(kept.map((c) => c.i));
  const holds = (c) => q.evidence.some((e) => c.t.includes(e));
  const rank = ranked.findIndex(holds) + 1;
  const found = rank > 0 && rank <= k;
  const stale = kept.some((c) => c.d === 'refund24');
  const a = answers.runs[`${qid}|${size}|${k}`];

  return (
    <figure class="lab not-content">
      <label class="pick">Student question
        <select value={qid} onChange={(e) => setQid(e.currentTarget.value)}>{rag.questions.map((x) => <option value={x.id} key={x.id}>{x.q}</option>)}</select>
      </label>
      <div class="sliders wide-first">
        <div class="slider"><span>Passage length</span><Seg label="Passage length" value={size} onChange={setSize} options={SIZES} /></div>
        <Slider label="Passages sent to the model" min={1} max={5} step={1} value={k} onInput={setK} />
      </div>

      <ol class="pipe">
        <li>
          <h4>Cut the pages into passages</h4>
          <div class="pages">
            {rag.docs.map((d) => (
              <div class="leaf" key={d.id}><span>{d.short}</span><div>{set.chunks.map((c, i) => c.d === d.id && <i key={i} title={c.t} class={`${keptIds.has(i) ? 'kept' : ''} ${holds(c) ? 'holds' : ''}`} />)}</div></div>
            ))}
          </div>
          <p class="key"><i class="kept" /> sent to the model <i class="holds" /> holds the answer</p>
        </li>
        <li>
          <h4>Rank them by closeness in meaning</h4>
          <div class="ranks">
            {ranked.slice(0, 6).map((c, n) => (
              <div class={`rank ${n < k ? 'kept' : ''}`} key={c.i}>
                <b>{c.s.toFixed(2)}</b><span class="track"><span style={{ width: `${Math.max(c.s, 0) * 100}%` }} /></span>
                <p><strong>{doc[c.d].short}.</strong> {c.t.length > 92 ? `${c.t.slice(0, 90)}\u2026` : c.t}{holds(c) && <em>holds the answer</em>}</p>
              </div>
            ))}
          </div>
          {q.evidence.length ? <Check state={found ? 'yes' : 'no'}>{found ? 'The answer made the cut.' : `The passage with the answer is ranked ${rank}. The model will never see it.`}</Check>
            : <Check state="none">No page answers this question. Search still returns its closest matches.</Check>}
        </li>
        <li>
          <h4>Hand the winners to the model</h4>
          <div class="context">{kept.map((c, n) => <p key={c.i}><b>[{n + 1}]</b> <Marked text={c.t} evidence={q.evidence} /></p>)}<p class="asked"><b>Question</b> {q.q}</p></div>
          {stale && <Check state="no">The archived 2024 refund page is in here too, and nothing marks it as old.</Check>}
        </li>
        <li>
          <h4>The model answers from what it was given</h4>
          {a ? <><p class="tape small">{a.text}</p><Check state={a.ok ? 'yes' : 'no'}>{a.note}</Check></> : <p class="sub">Recording this answer.</p>}
        </li>
      </ol>
    </figure>
  );
}
