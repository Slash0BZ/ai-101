import { useEffect, useState } from 'preact/hooks';
import { Seg, Slider } from '../ui.jsx';
import { media } from './media.js';

const STEPS = [0, 1, 2, 3, 4, 5, 6, 8, 10, 12, 15, 18, 21, 25, 29];
const PROMPTS = [
  { value: 'fox', label: 'Fox', q: 'photo of a red fox sitting on a wooden bridge in a misty forest' },
  { value: 'room', label: 'Reading corner', q: 'photo of a cozy reading corner with a green armchair, a lamp and a bookshelf' },
];

export default function Denoise() {
  const [p, setP] = useState('fox');
  const [n, setN] = useState(0);
  const [on, setOn] = useState(false);
  const last = n === STEPS.length;
  useEffect(() => {
    if (!on) return;
    if (last) { setOn(false); return; }
    const id = setTimeout(() => setN(n + 1), 550);
    return () => clearTimeout(id);
  }, [on, n]);
  const name = (k) => media(last ? `den-${p}-final.webp` : `den-${p}-${k}${String(STEPS[n]).padStart(2, '0')}.webp`);
  return (
    <figure class="lab not-content">
      <div class="lab-top"><Seg label="Prompt" value={p} onChange={(v) => { setP(v); setOn(false); }} options={PROMPTS} /></div>
      <p class="tape small">{PROMPTS.find((x) => x.value === p).q}</p>
      <div class="p3-pair">
        <div><img src={name('n')} alt={last ? 'The finished picture' : `The noisy picture before step ${STEPS[n] + 1}`} width="480" height="480" /><p>{last ? 'The finished picture' : 'What the model is given'}</p></div>
        <div><img src={name('x')} alt={last ? 'The finished picture' : `The model’s guess at step ${STEPS[n] + 1}`} width="480" height="480" /><p>{last ? 'Nothing left to remove' : 'What it thinks is under the noise'}</p></div>
      </div>
      <Slider label="Step" min={0} max={STEPS.length} step={1} value={n} onInput={(v) => { setN(v); setOn(false); }} format={(v) => (v === STEPS.length ? 'finished' : `${STEPS[v] + 1} of 30`)} />
      <div class="lab-foot"><button type="button" class="go" onClick={() => { if (last) setN(0); setOn(!on); }}>{on ? 'Pause' : last ? 'Play again' : 'Play'}</button>
        <p>{STEPS[n] < 3 ? 'The guess is only a blur, but the bright and dark areas are already close to their final places.' : STEPS[n] < 12 ? 'Shapes settle. The layout is mostly fixed by now.' : last ? 'Thirty steps from pure noise.' : 'Only texture and fine detail are still changing.'}</p></div>
    </figure>
  );
}
