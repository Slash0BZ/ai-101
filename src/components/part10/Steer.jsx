import { useState } from 'preact/hooks';
import data from '../../data/part10/steer.json';
import { Seg, Slider } from '../ui.jsx';

const NAMES = { ocean: 'Ocean', wedding: 'Wedding' };
const seeds = [...new Set(data.runs.map((r) => r.seed))];
const S = [...new Set(data.runs.map((r) => r.s))];

export default function Steer() {
  const [topic, setTopic] = useState('ocean');
  const [p, setP] = useState(data.prompts[0]);
  const [k, setK] = useState(0);
  const [n, setN] = useState(0);
  const r = data.runs.find((x) => x.topic === topic && x.prompt === p && x.s === S[k] && x.seed === seeds[n]);
  return (
    <figure class="lab not-content">
      <div class="lab-top"><Seg label="Direction" value={topic} onChange={setTopic} options={Object.entries(NAMES).map(([value, label]) => ({ value, label }))} />
        <div class="lab-actions"><button type="button" onClick={() => setN((n + 1) % seeds.length)}>Another try</button></div></div>
      <Seg label="Opening" value={p} onChange={setP} options={data.prompts.map((x) => ({ value: x, label: `${x}…` }))} />
      <p class="tape prose p10-steer" aria-live="polite">{p}<mark>{r.text.replace(/\s*\n+\s*/g, ' ')}</mark></p>
      <Slider label={`How much “${NAMES[topic].toLowerCase()}” to add`} min={0} max={S.length - 1} step={1} value={k} onInput={setK} format={(v) => (S[v] === 0 ? 'none' : `${S[v]}×`)} />
    </figure>
  );
}
