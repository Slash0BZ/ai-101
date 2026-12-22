import { useState } from 'preact/hooks';
import { Seg, Slider } from '../ui.jsx';
import { media } from './media.js';

const G = [1, 3, 7, 15];
const PROMPTS = [
  { value: 'bike', label: 'Bicycle', q: 'photo of a red bicycle leaning on a yellow wall, next to a blue door' },
  { value: 'sign', label: 'Sign', q: 'photo of a wooden sign outside a building that says “FERNBROOK LIBRARY”' },
];
const NOTE = {
  bike: ['The prompt is only a hint. Pictures drift away from it.', 'The request is mostly there, and the pictures look like photographs.', 'A common setting. The request is followed, with stronger contrast.', 'The prompt is pushed hard. Colors get heavy and surfaces look artificial.'],
  sign: ['The prompt is only a hint, and the lettering is noise.', 'There is a sign. The letters are not under control.', 'Closer, and still not reliable. This model learned what writing looks like, not how to spell.', 'More force does not teach it to spell.'],
};

export default function Dials() {
  const [p, setP] = useState('bike');
  const [g, setG] = useState(0);
  return (
    <figure class="lab not-content">
      <div class="lab-top"><Seg label="Prompt" value={p} onChange={setP} options={PROMPTS} /></div>
      <p class="tape small">{PROMPTS.find((x) => x.value === p).q}</p>
      <Slider label="Guidance" min={0} max={3} step={1} value={g} onInput={setG} format={(v) => G[v]} />
      <div class="p3-three">{[1, 2, 3].map((s) => <div key={s}><img src={media(`${p}-g${G[g]}-s${s}.webp`)} alt={`Result with seed ${s} at guidance ${G[g]}`} width="400" height="400" /><p>Seed {s}</p></div>)}</div>
      <p aria-live="polite">{NOTE[p][g]}</p>
    </figure>
  );
}
