import { useState } from 'preact/hooks';
import { Slider } from '../ui.jsx';
import data from '../../data/part4/load.json';

const SIZES = [11, 50, 200, 1000, 5000];
const n = (v) => Math.round(v).toLocaleString('en-US');

export default function LoadPages() {
  const [i, setI] = useState(0);
  const [s, setS] = useState(0);
  const q = data.questions[i];
  const pages = SIZES[s];
  // The question, the rules and the answers stay the same. Only the pages or the list of titles grow.
  const all = q.all.sent + (pages - 11) * data.page;
  const list = q.list.sent + q.list.turns * (pages - 11) * data.title;
  const top = Math.max(all, list);
  const side = (title, sent, a, extra) => (
    <div class="p4-side"><p class="case">{title}</p>
      <div class="p4-meter"><i class="b" style={{ width: `${(sent / top) * 100}%` }} /></div>
      <p><strong>{n(sent)} tokens</strong>{extra}</p>
      <p class={`check ${a.ok ? '' : 'no'}`}><span>{a.ok ? '\u2713' : '\u2715'}</span><span class="grow">{a.text}</span></p>
    </div>
  );
  return (
    <figure class="lab not-content">
      <label class="pick">Question<select value={i} onChange={(e) => setI(Number(e.currentTarget.value))}>{data.questions.map((x, j) => <option key={x.id} value={j}>{x.q}</option>)}</select></label>
      <div class="p4-two" aria-live="polite">
        {side('Send every page', all, q.all, ' in one call')}
        {side('Send the titles, open what is needed', list, q.list, ` in ${q.list.turns} calls`)}
      </div>
      <p><strong>Opened:</strong> {q.list.opened.length ? q.list.opened.join(', ') : 'nothing'}.</p>
      <Slider label="If the university had this many pages" min={0} max={SIZES.length - 1} step={1} value={s} onInput={setS} format={(v) => n(SIZES[v])} />
      <figcaption>{s === 0 ? 'The answers and token counts are recorded with the 11 real pages.' : 'The answers are from 11 pages. The token counts for more pages are calculated, not recorded.'}</figcaption>
    </figure>
  );
}
