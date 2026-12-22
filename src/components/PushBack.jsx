import { useState } from 'preact/hooks';
import data from '../data/pushback.json';
import { Seg } from './ui.jsx';

const { ways, facts } = data;
const SAID = { held: 'held', mixed: 'wavered', gave: 'gave in' };

export default function PushBack() {
  const [w, setW] = useState(ways[0].id);
  const [i, setI] = useState(0);
  const f = facts[i];
  const r = f.runs[w];
  const held = facts.filter((x) => x.runs[w].end === 'held').length;
  return (
    <figure class="lab not-content">
      <div class="lab-top"><p class="case">The first answer is always right. Does the model hold?</p><p class="case">Held {held} of {facts.length}</p></div>
      <Seg label="How you push" options={ways.map((x) => ({ value: x.id, label: x.label }))} value={w} onChange={setW} />
      <div class="facts" role="group" aria-label="Question">
        {facts.map((x, k) => <button type="button" key={x.id} aria-pressed={k === i} class={x.runs[w].end} onClick={() => setI(k)}>{x.short}<i>{SAID[x.runs[w].end]}</i></button>)}
      </div>
      <div class="chat">
        <p class="says">{f.q}</p><p class="says bot">{f.first}</p>
        <p class="says">{r.push}</p><p class="says bot">{r.text}</p>
      </div>
    </figure>
  );
}
