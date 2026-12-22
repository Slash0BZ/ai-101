import { useState } from 'preact/hooks';
import data from '../../data/part3/clone.json';
import { useClip, PlayButton } from './sound.jsx';

const ITEMS = [
  { id: 'same', name: 'Recording A', is: 'The same speaker' },
  { id: 'other', name: 'Recording B', is: 'A different speaker' },
  { id: 'clone', name: 'Recording C', is: 'The clone' },
];

function Item({ it, pick, setPick }) {
  const clip = useClip(`clone-${it.id}.mp3`);
  const s = data[it.id];
  return (
    <li class={pick && it.id === 'clone' ? 'is-clone' : ''}>
      <h4>{it.name}</h4>
      <PlayButton clip={clip} label="Listen" />
      {pick ? <><p><strong>{it.is}</strong>{pick === it.id && (it.id === 'clone' ? ', and you found it' : ', and your pick')}</p>
        <div class="p3-sim"><span><i style={{ width: `${s * 100}%` }} /></span><b>{s.toFixed(2)}</b></div></>
        : <button type="button" class="p3-choose" onClick={() => setPick(it.id)}>This is the clone</button>}
    </li>
  );
}

export default function Clone() {
  const [pick, setPick] = useState(null);
  const ref = useClip('clone-ref.mp3');
  return (
    <figure class="lab not-content">
      <div class="lab-foot"><PlayButton clip={ref} label="Hear the real voice" /><p>These {Math.round(data.ref_secs)} seconds are all that the cloning model got. Then listen to three recordings of a new sentence. Which one is the clone?</p></div>
      <ul class="p3-clones">{ITEMS.map((it) => <Item key={it.id} it={it} pick={pick} setPick={setPick} />)}</ul>
      <p aria-live="polite">{pick && <>The bars show how alike each voice is to the first one, according to a model made to recognize speakers. The clone scores {data.clone.toFixed(2)}. A different speaker scores {data.other.toFixed(2)}, and four others scored between {Math.min(...Object.values(data.others).slice(1)).toFixed(2)} and {Math.max(...Object.values(data.others).slice(1)).toFixed(2)}. A bank that accepts anything above 0.7 would let the clone in.</>}</p>
      <figcaption>No real person’s voice was used. The “real” speaker is itself a synthetic voice.</figcaption>
    </figure>
  );
}
