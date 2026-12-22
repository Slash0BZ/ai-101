import { useState } from 'preact/hooks';
import data from '../../data/part6/search.json';
import { Seg } from '../ui.jsx';

const q = data.questions.find((x) => x.deep);
const WANT = 3;
const RULES = [['year', 'Only current pages', (p) => p.year === 2026], ['who', 'Only pages this student may see', (p) => p.who === 'all']];

export default function FilterLab() {
  const [on, setOn] = useState({ year: false, who: false });
  const [when, setWhen] = useState('after');
  const ok = (i) => RULES.every(([id, , test]) => !on[id] || test(data.passages[i]));
  const any = on.year || on.who;
  const sent = when === 'before' ? q.deep.filter(ok).slice(0, WANT) : q.deep.slice(0, WANT).filter(ok);
  const cut = when === 'before' ? q.deep.slice(0, q.deep.indexOf(sent.at(-1))).filter((i) => !ok(i)) : q.deep.slice(0, WANT).filter((i) => !ok(i));
  const rows = q.deep.filter((i) => sent.includes(i) || cut.includes(i));
  const old = sent.some((i) => data.passages[i].year !== 2026);
  const secret = sent.some((i) => data.passages[i].who !== 'all');
  return (
    <figure class="lab not-content">
      <p class="tape small">{q.q}</p>
      <div class="p6-checks">{RULES.map(([id, label]) => <label key={id}><input type="checkbox" checked={on[id]} onChange={(e) => setOn({ ...on, [id]: e.currentTarget.checked })} />{label}</label>)}</div>
      <Seg label="When to filter" value={when} onChange={setWhen} options={[{ value: 'after', label: 'Search, then filter' }, { value: 'before', label: 'Filter, then search' }]} />
      <ol class="p6-hits">
        {rows.map((i) => { const p = data.passages[i]; return (
          <li key={i} class={ok(i) ? '' : 'cut'}>
            <span class="p6-tags"><i class={p.year === 2026 ? '' : 'warn'}>{p.year}</i><i class={p.who === 'all' ? '' : 'warn'}>{p.who === 'all' ? 'everyone' : 'staff only'}</i></span>
            <p><strong>{p.title}.</strong> {p.t}</p>
          </li>); })}
      </ol>
      <p class={`check ${old || secret || sent.length < WANT ? 'no' : 'yes'}`} aria-live="polite"><span aria-hidden="true">{old || secret || sent.length < WANT ? '✕' : '✓'}</span>
        {secret ? 'A staff-only page reaches the model, and the model may repeat it to a student.' : old ? 'Two refund policies reach the model, and they disagree.' : sent.length < WANT ? `The search returned three passages and the filter removed ${WANT - sent.length}. Only ${sent.length} ${sent.length === 1 ? 'is' : 'are'} left.` : 'Three passages, all current and all allowed.'}
        {!any && ' No filter is on.'}</p>
    </figure>
  );
}
