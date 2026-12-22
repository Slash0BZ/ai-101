import { useState } from 'preact/hooks';
import { Seg, Slider } from '../ui.jsx';
import { media } from './media.js';

const G = [1, 3, 7, 15];
const PROMPTS = [
  { value: 'bike', label: 'Bicycle', q: 'photo of a red bicycle leaning on a yellow wall, next to a blue door' },
  { value: 'sign', label: 'Sign', q: 'photo of a wooden sign outside a building that says “FERNBROOK LIBRARY”' },
];
const NOTE = {
  bike: ['The prompt is hardly followed. Only seed 3 has a bicycle, and a small one.', 'Bicycle, wall and door are all there. The pictures look like photographs, but the colors land on the wrong things: seed 1 has a red wall.', 'A common setting. The colors are stronger, and still mixed up: the bicycle of seed 2 has turned blue.', 'The prompt is pushed hard. Colors are harsh, and seed 1 looks like a cartoon. Only seed 3 gets every color right.'],
  sign: ['Seeds 2 and 3 have a sign, with marks that only look like letters.', 'Real letters now, in the wrong order. No seed spells the name.', 'Seed 2 comes close: LIBRARY is right, FERNBROOK is not. Seed 1 has lost its sign.', 'More force does not teach it to spell. Seed 2 got worse.'],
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
