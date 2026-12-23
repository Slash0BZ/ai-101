import { useState } from 'preact/hooks';
import data from '../data/continuations.json';
import { Slider } from './ui.jsx';

const NOTE = {
  0: 'The safest token every time. Soon the text circles back to words it has already used.',
  0.4: 'Cautious and plain. It mostly holds together.',
  0.7: 'Varied and still readable.',
  1: 'The model\u2019s own odds, unchanged. More surprising, and more likely to wander off.',
  1.5: 'Unlikely tokens now win often, and once one is in the text, the next step has to carry on from it.',
  2: 'The odds are nearly flat. First the grammar goes, then the words themselves.',
};

export default function Continuations() {
  const [i, setI] = useState(2);
  const r = data.runs[i];
  const parts = r.t === 0 ? r.text.split(/(a student at the|was a student at the)/) : [r.text];
  return (
    <figure class="lab not-content">
      <Slider label="Temperature" min={0} max={data.runs.length - 1} step={1} value={i} onInput={setI} format={(v) => data.runs[v].t.toFixed(1)} />
      <p class="tape prose"><span>{data.prompt}</span>{parts.map((p, k) => (k % 2 ? <mark key={k}>{p}</mark> : p))}</p>
      <figcaption>{NOTE[r.t]}</figcaption>
    </figure>
  );
}
