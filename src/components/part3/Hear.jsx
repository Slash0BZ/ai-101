import { useState } from 'preact/hooks';
import data from '../../data/part3/hear.json';
import { Seg, Slider } from '../ui.jsx';
import { media } from './media.js';
import { useClip, PlayButton } from './sound.jsx';

const LEVELS = ['a quiet room', 'a little chatter', 'a busy room', 'a loud cafeteria', 'the crowd is louder than the caller'];

function Text({ name, about, r }) {
  return (
    <div class="p3-heard">
      <h4>{name} <small>{about}</small></h4>
      <p>{r.words.map(([w, bad], i) => (<span key={i}>{bad ? <mark>{w}</mark> : w} </span>))}</p>
      <p class="sub">{r.wer === 0 ? 'Every word is right.' : `Word error rate: ${r.wer}%`}</p>
    </div>
  );
}

export default function Hear() {
  const [id, setId] = useState('refund');
  const [n, setN] = useState(0);
  const line = data.find((d) => d.id === id);
  const r = line.runs[n];
  const clip = useClip(`hear-${id}-${n}.mp3`);
  return (
    <figure class="lab not-content">
      <div class="lab-top"><Seg label="Caller" value={id} onChange={setId} options={data.map((d) => ({ value: d.id, label: d.label }))} /></div>
      <Slider label="Background noise" min={0} max={4} step={1} value={n} onInput={setN} format={(v) => LEVELS[v]} />
      <div class="p3-spec">
        <img src={media(`hear-${id}-${n}.webp`)} alt={`Spectrogram of the call in ${LEVELS[n]}. Time runs left to right and pitch bottom to top.`} width="600" height="120" />
        {clip.on && <i style={{ left: `${Math.min(100, clip.t / line.secs * 100)}%` }} />}
      </div>
      <div class="lab-foot">
        <PlayButton clip={clip} label="Listen" />
        <p><span class="sub">The caller said:</span> {line.said}</p>
      </div>
      <div class="p3-two" aria-live="polite">
        <Text name="Whisper tiny" about="2022, very small" r={r.small} />
        <Text name="Parakeet 0.6B" about="2025, larger" r={r.large} />
      </div>
      <figcaption>Yellow marks what differs from the caller’s words. Missing words are not marked, but they count as errors.</figcaption>
    </figure>
  );
}
