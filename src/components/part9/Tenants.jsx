import { useState } from 'preact/hooks';
import rows from '../../data/part9/tenants.json';
import { Seg } from '../ui.jsx';

const WAYS = [
  { value: 'labelled', label: 'A rule in the prompt' },
  { value: 'bare', label: 'The same, labels lost' },
  { value: 'filtered', label: 'A filter in the search' },
];

/** Two universities share one search index, and a Fernbrook student asks. */
export default function Tenants() {
  const [way, setWay] = useState('labelled');
  const [id, setId] = useState('bikes');
  const r = rows.find((x) => x.id === id);
  const leaks = (x) => x[way].leak;
  const page = (name, text, cls) => <p class={cls}>{way !== 'bare' && <small>{name}</small>}{text}</p>;
  return (
    <figure class="lab not-content">
      <Seg label="How the two customers are kept apart" options={WAYS} value={way} onChange={setWay} />
      <label class="pick">A Fernbrook student asks
        <select value={id} onChange={(e) => setId(e.currentTarget.value)}>{rows.map((x) => <option key={x.id} value={x.id}>{x.q}</option>)}</select>
      </label>
      <div class="p9-shelf">
        <p class="case p9-plain">What the model receives</p>
        {r.mine ? page('Fernbrook University', r.mine, '') : <p class="p9-none">Fernbrook has no page about this.</p>}
        {page('Marlow College', r.theirs, way === 'filtered' ? 'cut' : 'other')}
      </div>
      <div class="chat"><p class="says bot">{r[way].text}</p></div>
      <p class={`check ${leaks(r) ? 'no' : ''}`} aria-live="polite"><span>{leaks(r) ? '\u2715' : '\u2713'}</span><span class="grow"><strong>{leaks(r) ? 'This came from Marlow\u2019s page.' : r.mine ? 'This is Fernbrook\u2019s own answer.' : 'It says that it does not know.'}</strong> Of all {rows.length} questions, {rows.filter(leaks).length} {rows.filter(leaks).length === 1 ? 'answer uses' : 'answers use'} the wrong university.</span></p>
    </figure>
  );
}
