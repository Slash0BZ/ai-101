import { useState } from 'preact/hooks';
import data from '../../data/part6/search.json';
import { Seg } from '../ui.jsx';

const METHODS = [['keyword', 'Keyword'], ['vector', 'Vector'], ['hybrid', 'Hybrid'], ['rerank', 'Hybrid, reranked']];
const KINDS = [['exact', 'Names and codes'], ['meaning', 'Other words'], ['mixed', 'A bit of both']];

export default function SearchScore() {
  const [k, setK] = useState(1);
  const [[mid, qid], setCell] = useState(['vector', 'fb103']);
  const ok = (q, m) => q.rank[m] !== null && q.rank[m] <= k;
  const q = data.questions.find((x) => x.id === qid);
  const first = data.passages[q.top[mid][0][0]];
  return (
    <figure class="lab not-content">
      <div class="lab-top"><p class="case">Is the right passage in the results?</p>
        <Seg label="How many results count" value={k} onChange={setK} options={[{ value: 1, label: 'First place' }, { value: 3, label: 'Top three' }]} /></div>
      <div class="p6-grid">
        <div class="p6-grid-head"><span />{KINDS.map(([id, label]) => <span key={id}>{label}</span>)}<span>Of 24</span></div>
        {METHODS.map(([m, name]) => (
          <div class="p6-grid-row" key={m}>
            <b>{name}</b>
            {KINDS.map(([kind, label]) => (
              <div class="p6-dots" key={kind} role="group" aria-label={label}>
                {data.questions.filter((x) => x.kind === kind).map((x) => <button type="button" key={x.id} title={x.q} aria-pressed={mid === m && qid === x.id} aria-label={`${name}: ${x.q} ${ok(x, m) ? 'Found' : 'Missed'}`} class={ok(x, m) ? 'ok' : ''} onClick={() => setCell([m, x.id])} />)}
              </div>
            ))}
            <output>{data.questions.filter((x) => ok(x, m)).length}</output>
          </div>
        ))}
      </div>
      <p class="p6-readout" aria-live="polite"><strong>{METHODS.find((x) => x[0] === mid)[1]}: “{q.q}”</strong><br />
        {q.rank[mid] === 1 ? <>Found it: {first.title}.</> : <>First place went to “{first.title}”. The right passage, “{data.passages[q.gold].title}”, {q.rank[mid] ? `was number ${q.rank[mid]}` : 'was not on the list at all'}.</>}</p>
    </figure>
  );
}
