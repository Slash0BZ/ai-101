import { useState } from 'preact/hooks';
import data from '../../data/part10/finetune.json';
import { Seg, Slider } from '../ui.jsx';

const GROUPS = [
  ['taught', 'The new facts', 'Asked with the words it was trained on'],
  ['reworded', 'The new facts, asked differently', 'Same facts, new sentences'],
  ['neighbors', 'Similar old facts', 'Other mascots, another library'],
  ['other', 'Unrelated old facts', 'A capital, a painting, a founder'],
];

export default function Rewrite() {
  const [mode, setMode] = useState('alone');
  const [k, setK] = useState(0);
  const [g, setG] = useState('taught');
  const snap = data.runs[mode][k];
  const right = (id) => snap[id].filter((x) => x.ok).length;
  return (
    <figure class="lab not-content">
      <Seg label="Training text" value={mode} onChange={setMode} options={[{ value: 'alone', label: 'New facts only' }, { value: 'some', label: `Plus ${data.some.length} old facts` }, { value: 'more', label: `Plus ${data.more.length} old facts` }]} />
      <Slider label="Training steps" min={0} max={data.steps.length - 1} step={1} value={k} onInput={setK} format={(v) => data.steps[v]} />
      <div class="p10-groups">
        {GROUPS.map(([id, name, hint]) => (
          <button type="button" key={id} aria-pressed={g === id} class={g === id ? 'on' : ''} onClick={() => setG(id)}>
            <span><b>{name}</b><small>{hint}</small></span>
            <span class="track"><i style={{ width: `${(right(id) / snap[id].length) * 100}%` }} /></span><output>{right(id)} of {snap[id].length}</output>
          </button>
        ))}
      </div>
      <p class="sub">How many questions it completes correctly. Tap a row to read what it writes.</p>
      <ul class="p10-says" aria-live="polite">{data.ask[g].map(([q], i) => <li key={q} class={snap[g][i].ok ? 'ok' : ''}>{q}<mark>{snap[g][i].text.split('\n')[0]}</mark>{!snap[g][i].ok && <b class="sr-only"> (wrong)</b>}</li>)}</ul>
    </figure>
  );
}
