import { useState } from 'preact/hooks';
import data from '../../data/part6/search.json';

const METHODS = [
  { id: 'keyword', name: 'Keyword', note: 'Counts shared words. Rare words count more.', digits: 1 },
  { id: 'vector', name: 'Vector', note: 'Compares meaning, as cosine similarity.', digits: 2 },
  { id: 'hybrid', name: 'Hybrid', note: 'Merges the two lists by position. The score only orders them.', digits: 4 },
  { id: 'rerank', name: 'Hybrid, reranked', note: 'A second model rereads the ten best and scores each from 0 to 1.', digits: 2 },
];
const KINDS = [['exact', 'Exact names and codes'], ['meaning', 'Said in other words'], ['mixed', 'A bit of both']];
const place = (r) => (r ? `No. ${r}` : 'Not found');

export default function SearchRace() {
  const [qid, setQid] = useState('burrow');
  const [mid, setMid] = useState('vector');
  const q = data.questions.find((x) => x.id === qid);
  const m = METHODS.find((x) => x.id === mid);
  const best = q.top[mid][0]?.[1] || 1;
  return (
    <figure class="lab not-content">
      <label class="pick">Student question
        <select value={qid} onChange={(e) => setQid(e.currentTarget.value)}>
          {KINDS.map(([k, label]) => <optgroup label={label} key={k}>{data.questions.filter((x) => x.kind === k).map((x) => <option value={x.id} key={x.id}>{x.q}</option>)}</optgroup>)}
        </select>
      </label>
      <div class="p6-methods" role="group" aria-label="Kind of search">
        {METHODS.map((x) => (
          <button type="button" key={x.id} aria-pressed={x.id === mid} class={q.rank[x.id] === 1 ? 'first' : ''} onClick={() => setMid(x.id)}>
            {x.name}<b>{place(q.rank[x.id])}</b>
          </button>
        ))}
      </div>
      <p class="sub">The number is where the right passage landed. {m.note}</p>
      <ol class="p6-hits" aria-live="polite">
        {q.top[mid].map(([i, s]) => (
          <li key={i} class={i === q.gold ? 'gold' : ''}>
            <span class="p6-score"><b>{s.toFixed(m.digits)}</b><span class="track"><span style={{ width: `${Math.max(0, s / best) * 100}%` }} /></span></span>
            <p><strong>{data.passages[i].title}{data.passages[i].year === 2024 ? ', 2024' : ''}.</strong> {data.passages[i].t}{i === q.gold && <em>right passage</em>}</p>
          </li>
        ))}
      </ol>
    </figure>
  );
}
