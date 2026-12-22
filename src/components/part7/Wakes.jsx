import { useState } from 'preact/hooks';
import { Slider } from '../ui.jsx';
import { Switch } from './parts.jsx';

// An invented day. Times are hours after midnight.
const EVENTS = [
  { t: 8.1, name: 'A professor cancels the 9:00 lecture', need: 0.75 },
  { t: 11.4, name: 'A seat opens in a full course', need: 0.25 },
  { t: 14.2, name: 'A library book is ready to pick up', need: 48 },
  { t: 16.6, name: 'An essay due at 18:00 is still not uploaded', need: 1.2 },
];
const READ = 6000; // tokens the agent reads each time it wakes up
const clock = (h) => `${Math.floor(h)}:${String(Math.round((h % 1) * 60)).padStart(2, '0')}`;
const wait = (h) => (h < 1 / 60 ? 'at once' : h < 1 ? `${Math.round(h * 60)} min later` : `${Math.floor(h)} h ${Math.round((h % 1) * 60)} min later`);
const STEPS = [5, 10, 15, 30, 60, 120, 240];

export default function Wakes() {
  const [s, setS] = useState(4);
  const [hook, setHook] = useState(false);
  const every = STEPS[s] / 60;
  const beats = Array.from({ length: Math.round(24 / every) }, (_, i) => i * every);
  const seen = EVENTS.map((e) => (hook ? e.t : Math.ceil(e.t / every - 1e-9) * every));
  const wakes = hook ? EVENTS.length : beats.length;
  const late = seen.filter((x, i) => x - EVENTS[i].t > EVENTS[i].need).length;
  return (
    <figure class="lab p7-fig not-content">
      <Switch label="Let events wake the agent" hint="The mail server and the course system send a signal when something changes" on={hook} onChange={setHook} />
      {!hook && <Slider label="Heartbeat every" value={s} min={0} max={STEPS.length - 1} step={1} onInput={setS} format={(v) => (STEPS[v] < 60 ? `${STEPS[v]} minutes` : STEPS[v] === 60 ? 'hour' : `${STEPS[v] / 60} hours`)} />}
      <svg class="p7-day" viewBox="0 0 640 96" role="img" aria-label={`The agent wakes ${wakes} times in a day`}>
        <line x1="8" x2="632" y1="48" y2="48" />
        {[0, 6, 12, 18, 24].map((h) => <text key={h} x={8 + h * 26} y="90" text-anchor={h ? (h === 24 ? 'end' : 'middle') : 'start'}>{h}:00</text>)}
        {(hook ? seen : beats).map((b) => <line key={b} class="beat" x1={8 + b * 26} x2={8 + b * 26} y1="34" y2="62" />)}
        {EVENTS.map((e) => <circle key={e.t} cx={8 + e.t * 26} cy="16" r="7" />)}
      </svg>
      <ul class="p7-seen">
        {EVENTS.map((e, i) => { const bad = seen[i] - e.t > e.need; return <li key={e.t} class={bad ? 'missed' : ''}><span>{clock(e.t)} {e.name}</span><b>{bad ? `Too late, ${wait(seen[i] - e.t)}` : `Noticed ${wait(seen[i] - e.t)}`}</b></li>; })}
      </ul>
      <div class="p7-stats" aria-live="polite">
        <p><b>{wakes}</b>wake-ups a day</p>
        <p><b>{((wakes * READ) / 1000).toLocaleString('en-US')}k</b>tokens read, at 6,000 for each</p>
        <p><b>{late} of 4</b>noticed too late</p>
      </div>
    </figure>
  );
}
