import { useState } from 'preact/hooks';
import data from '../../data/part8/merge.json';
import { Slider } from '../ui.jsx';

const { steps, totals } = data;

export default function Merge() {
  const [i, setI] = useState(0);
  const s = steps[i];
  const bar = (label, v, n) => <div><b>{label}</b><span class="track"><span style={{ width: `${(v / n) * 100}%` }} /></span><output>{v} of {n}</output></div>;
  return (
    <figure class="lab not-content">
      <Slider label="Mix" min={0} max={steps.length - 1} step={1} value={i} onInput={setI} format={() => `${Math.round((1 - s.w) * 100)}% sorting, ${Math.round(s.w * 100)}% calendar`} />
      <div class="p8-two">{bar('Sort a message', s.sort, totals.sort)}{bar('Write a calendar entry', s.clock, totals.clock)}</div>
      <div class="p8-pair">
        <div class="chat"><p class="says">{data.ask.sort}</p><p class="says bot">{s.sortText || '(empty)'}</p></div>
        <div class="chat"><p class="says">{data.ask.clock}</p><p class="says bot">{s.clockText || '(empty)'}</p></div>
      </div>
    </figure>
  );
}
