import { useMemo, useState } from 'preact/hooks';
import data from '../../data/part6/search.json';
import { makeIndex } from './bm25.js';

const TRY = ['library hours', 'What is FB-130 for?', 'Can I keep a hamster in my dorm?', 'CS210', 'CS 210'];

export default function KeywordLab() {
  const [q, setQ] = useState(TRY[0]);
  const index = useMemo(() => makeIndex(data.passages.map((p) => `${p.title}. ${p.t}`)), []);
  const terms = index.terms(q);
  const hits = index.search(q).slice(0, 4);
  const most = hits[0]?.s ?? 1;
  return (
    <figure class="lab not-content">
      <label class="field">Search the 60 passages by keyword
        <input type="text" class="p6-input" value={q} maxLength={90} autocomplete="off" onInput={(e) => setQ(e.currentTarget.value)} />
      </label>
      <div class="p6-try" role="group" aria-label="Examples">{TRY.map((t) => <button type="button" key={t} aria-pressed={t === q} onClick={() => setQ(t)}>{t}</button>)}</div>
      <div class="p6-terms">
        {terms.map((t) => <span key={t.w} class={t.skip || !t.df ? 'none' : ''}><b>{t.w}</b><i>{t.skip ? 'ignored, too common' : t.df ? `in ${t.df} of 60, worth ${t.weight.toFixed(1)}` : 'in no passage'}</i></span>)}
        {!terms.length && <span class="none"><b>…</b><i>type a word</i></span>}
      </div>
      <ol class="p6-hits" aria-live="polite">
        {hits.map((h) => (
          <li key={h.i}>
            <span class="p6-score"><b>{h.s.toFixed(1)}</b><span class="track p6-parts">{h.parts.map((p, n) => <span key={n} title={`${p.w}: ${p.s.toFixed(1)}`} style={{ width: `${(p.s / most) * 100}%` }} />)}</span></span>
            <p><strong>{data.passages[h.i].title}{data.passages[h.i].year === 2024 ? ', 2024' : ''}.</strong> {data.passages[h.i].t}<small>Matched: {h.parts.map((p) => p.w).join(', ')}</small></p>
          </li>
        ))}
        {!hits.length && <li class="p6-empty">No passage shares a word with this.</li>}
      </ol>
    </figure>
  );
}
