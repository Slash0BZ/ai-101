import { useState } from 'preact/hooks';
import data from '../../data/part2/analogy.json';
import { Seg } from '../ui.jsx';

const RULE = [{ value: true, label: 'As in the demo' }, { value: false, label: 'Show every word' }];
const NOTE = {
  king: ['Queen comes first, as promised.', 'The word closest to the result is king, the word we started from. The sum moved it a little toward queen, and not all the way.'],
  Paris: ['Tokyo. “Toyko” is there too, because the vectors were learned from news articles, typing errors included.', 'This one needs no help. Tokyo is first even when every word may answer.'],
  sushi: ['The direction from Japan to Germany leads from sushi to schnitzel.', 'Sushi itself is still a little closer.'],
  doctor: ['This looks like a shocking prejudice, and it was often quoted as one.', 'The closest word is doctor. The demo was not allowed to say so. Nurse is still near, so there is a real bias in the vectors, but the demo made it look larger.'],
};

export default function Analogy() {
  const [i, setI] = useState(0);
  const [hide, setHide] = useState(true);
  const { sum, near } = data[i];
  const shown = near.filter(([w]) => !hide || !sum.includes(w)).slice(0, 5);
  return (
    <figure class="lab not-content">
      <div class="p2-chips" role="group" aria-label="Sum">{data.map((x, k) => <button type="button" key={k} aria-pressed={k === i} onClick={() => setI(k)}>{x.sum[0]} − {x.sum[1]} + {x.sum[2]}</button>)}</div>
      <Seg label="Which words may answer" options={RULE} value={hide} onChange={setHide} />
      <ol class="p2-near">
        {shown.map(([w, s], k) => <li key={w} class={k ? '' : 'first'}><span>{w}</span><span class="track"><i style={{ width: `${s * 100}%` }} /></span><output>{s.toFixed(2)}</output></li>)}
      </ol>
      <p class="p2-near-note" aria-live="polite">{NOTE[sum[0]][hide ? 0 : 1]}</p>
    </figure>
  );
}
