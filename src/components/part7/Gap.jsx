import { useState } from 'preact/hooks';
import { Seg, Slider } from '../ui.jsx';

// Invented events on a screen, in seconds.
const END = 24;
const EVENTS = [
  { t: 2, until: END, name: 'The page finishes loading' },
  { t: 7, until: 10, name: 'A notice says the seat is held for 3 seconds' },
  { t: 13, until: END, name: 'A window opens over the button' },
  { t: 17, until: END, name: 'You say \u201cno, the other section\u201d' },
];

export default function Gap() {
  const [mode, setMode] = useState('shots');
  const [gap, setGap] = useState(5);
  const live = mode === 'live';
  const looks = live ? [] : Array.from({ length: Math.floor(END / gap) + 1 }, (_, i) => i * gap);
  const seen = EVENTS.map((e) => (live ? e.t + 0.3 : looks.find((l) => l >= e.t && l <= e.until)));
  const x = (t) => `${(t / END) * 100}%`;
  return (
    <figure class="lab p7-fig not-content">
      <Seg label="How it watches" value={mode} onChange={setMode} options={[{ value: 'shots', label: 'Screenshot loop' }, { value: 'live', label: 'Live stream' }]} />
      {!live && <Slider label="One look every" value={gap} min={1} max={12} step={1} onInput={setGap} format={(v) => (v === 1 ? '1 second' : `${v} seconds`)} />}
      <div class="p7-watch" aria-hidden="true">
        <div class="eyes">{live ? <span class="all" /> : looks.map((l) => <i key={l} style={{ left: x(l) }} />)}</div>
        {EVENTS.map((e, i) => <div class="ev" key={e.t}><span class={`bar ${seen[i] === undefined ? 'missed' : ''}`} style={{ left: x(e.t), width: x(e.until - e.t) }} />{seen[i] !== undefined && <b style={{ left: x(Math.min(seen[i], END)) }} />}</div>)}
      </div>
      <p class="legend" aria-hidden="true"><span><i class={live ? 'p7-look all' : 'p7-look'} />{live ? 'The agent is watching' : 'The agent looks'}</span><span><i />Something is on the screen</span><span><i class="p7-dot" />First seen</span></p>
      <ul class="p7-seen" aria-live="polite">
        {EVENTS.map((e, i) => <li key={e.t} class={seen[i] === undefined ? 'missed' : ''}><span>{e.name}</span><b>{seen[i] === undefined ? 'Never seen' : live ? 'Seen at once' : seen[i] === e.t ? 'Seen at once' : `Seen ${seen[i] - e.t} s later`}</b></li>)}
      </ul>
    </figure>
  );
}
