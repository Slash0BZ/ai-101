import { useState } from 'preact/hooks';
import data from '../../data/part3/calls.json';
import { Seg } from '../ui.jsx';
import { useClip, PlayButton } from './sound.jsx';

const DESIGNS = [
  { value: 'turns', label: 'Take turns', note: 'The system waits until the caller is silent, looks up the record, and only then speaks. The “mm-hmm” sounds like a new turn, so it stops in the middle of the answer.' },
  { value: 'duplex', label: 'Full duplex', note: 'It listens while it speaks, so the “mm-hmm” does no harm. But the same model does the lookup, and the line is silent until it is done.' },
  { value: 'delegate', label: 'Full duplex with delegation', note: 'A second model does the lookup in the background. The voice keeps the conversation going, and picks up a detail that it needs.' },
];
const LANES = [['user', 'Caller'], ['bot', 'Assistant'], ['work', 'Lookup']];

export default function Call() {
  const [id, setId] = useState('turns');
  const d = data[id];
  const clip = useClip(`call-${id}.mp3`);
  const max = Math.max(...Object.values(data).map((c) => c.secs));
  const at = (t, w) => ({ left: `${t / max * 100}%`, width: `${w / max * 100}%` });
  const now = clip.on ? d.ev.filter((e) => clip.t >= e.t && clip.t < e.t + e.d + 0.3) : [];
  const line = now[now.length - 1];
  return (
    <figure class="lab not-content">
      <div class="lab-top"><Seg label="Design" value={id} onChange={setId} options={DESIGNS} /></div>
      <div class="p3-lanes">
        {LANES.map(([k, l]) => (
          <div key={k}><span>{l}</span><div>{k === 'work' ? <i class="lookup" style={at(...d.work)} /> : d.ev.filter((e) => e.who === k).map((e) => <i key={e.t} class={k} title={e.s} style={at(e.t, e.d)} />)}</div></div>
        ))}
        {clip.on && <div class="p3-over"><i class="p3-head" style={{ left: `${clip.t / max * 100}%` }} /></div>}
      </div>
      <p class="p3-caption" aria-hidden="true">{clip.on ? (line ? <><b>{line.who === 'user' ? 'Caller' : 'Assistant'}:</b> {line.s}</> : 'Silence') : 'Play the call to follow the words here.'}</p>
      <div class="lab-foot">
        <PlayButton clip={clip} label="Play the call" />
        <p>First word after <strong>{d.first} seconds</strong>. {DESIGNS.find((x) => x.value === id).note}</p>
      </div>
      <details class="p3-words"><summary>Read the call</summary>{d.ev.map((e) => <p key={e.t}><b>{e.who === 'user' ? 'Caller' : 'Assistant'}, {e.t.toFixed(1)} s:</b> {e.s}</p>)}</details>
      <figcaption>A staged call. We wrote the words and placed the clips to show the three designs. The lookup takes 4.5 seconds in each.</figcaption>
    </figure>
  );
}
