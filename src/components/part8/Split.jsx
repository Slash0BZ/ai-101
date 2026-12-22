import { useState } from 'preact/hooks';
import { Seg } from '../ui.jsx';

const WAYS = {
  data: { name: 'Data parallelism', text: 'Every GPU holds a full copy of the model and answers different requests. Four GPUs serve four times the traffic. The model must fit on one GPU, and a single answer comes no faster.' },
  tensor: { name: 'Tensor parallelism', text: 'Every layer is cut into slices, and all four GPUs work on the same token together. The model can be four times larger and each answer comes faster. The GPUs swap results at every layer, so they need a very fast link between them.' },
  pipeline: { name: 'Pipeline parallelism', text: 'Each GPU holds a block of layers and passes its result on, like an assembly line. The model can be four times larger and the links can be slower. One answer comes no faster, because it still visits the GPUs one after another.' },
};
const LAYERS = 8;

export default function Split() {
  const [way, setWay] = useState('tensor');
  return (
    <figure class="lab not-content">
      <Seg label="Way to split" options={Object.entries(WAYS).map(([value, w]) => ({ value, label: w.name.replace(' parallelism', '') }))} value={way} onChange={setWay} />
      <div class={`p8-split ${way}`} role="img" aria-label={WAYS[way].text}>
        {[0, 1, 2, 3].map((g) => (
          <div key={g}>
            <b>GPU {g + 1}</b>
            <div class="p8-stack">
              {Array.from({ length: LAYERS }, (_, l) => {
                const on = way !== 'pipeline' || Math.floor(l / 2) === g;
                return <span key={l} class={on ? 'on' : ''}>{on && (way === 'tensor' ? <i style={{ width: '25%', marginLeft: `${g * 25}%` }} /> : <i style={{ width: '100%' }} />)}</span>;
              })}
            </div>
            <small>{way === 'data' ? `request ${g + 1}` : way === 'tensor' ? 'a quarter of every layer' : `layers ${g * 2 + 1} and ${g * 2 + 2}`}</small>
          </div>
        ))}
      </div>
      <p aria-live="polite"><strong>{WAYS[way].name}.</strong> {WAYS[way].text}</p>
    </figure>
  );
}
