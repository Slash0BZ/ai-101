import { useState } from 'preact/hooks';
import d from '../../data/part3/timing.json';
import { Seg, Slider } from '../ui.jsx';

export default function Pipeline3() {
  const [stream, setStream] = useState(false);
  const [wait, setWait] = useState(0.8);
  const parts = [
    ['Waiting to be sure', wait, 'wait'],
    ['Speech recognition', d.asr, 'asr'],
    ['Language model', stream ? d.llm_sentence : d.llm_all, 'llm'],
    ['Text to speech', stream ? d.tts_sentence : d.tts_all, 'tts'],
  ];
  const total = parts.reduce((a, p) => a + p[1], 0);
  const max = 1.6 + d.asr + d.llm_all + d.tts_all;
  let at = 0;
  return (
    <figure class="lab not-content">
      <div class="lab-top"><Seg label="How stages hand over" value={stream} onChange={setStream} options={[{ value: false, label: 'Finish each stage first' }, { value: true, label: 'Pass on the first sentence' }]} /></div>
      <Slider label="Silence before the system reacts" min={0.2} max={1.6} step={0.1} value={wait} onInput={(v) => setWait(Math.round(v * 10) / 10)} format={(v) => `${v.toFixed(1)} s`} />
      <p class="p3-total" aria-live="polite"><b>{total.toFixed(1)} s</b> of silence before the caller hears anything</p>
      <div class="p3-stages">
        {parts.map(([l, v, k]) => { const left = at; at += v; return <div key={k}><span>{l}</span><div><i class={k} style={{ left: `${left / max * 100}%`, width: `${v / max * 100}%` }} /></div><b>{v.toFixed(1)} s</b></div>; })}
      </div>
      <figcaption>Two people in conversation usually leave about 0.2 seconds between turns. These times were measured on a computer without a graphics card. A hosted system is several times faster, but it has the same stages in the same order.</figcaption>
    </figure>
  );
}
