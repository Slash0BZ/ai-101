import { useEffect, useRef, useState } from 'preact/hooks';
import run from '../../data/part9/stream.json';
import { Seg } from '../ui.jsx';

/** The same recorded answer twice: shown when it is finished, and shown as it is written. */
export default function Stream() {
  const [speed, setSpeed] = useState(1);
  const [now, setNow] = useState(null);
  const timer = useRef(0);
  useEffect(() => () => cancelAnimationFrame(timer.current), []);
  const end = run.ms / speed;
  const start = () => {
    cancelAnimationFrame(timer.current);
    const began = performance.now();
    const step = () => {
      const t = performance.now() - began;
      setNow(Math.min(t, end));
      if (t < end) timer.current = requestAnimationFrame(step);
    };
    step();
  };
  const at = (now ?? 0) * speed;
  const partial = run.ticks.filter(([t]) => t <= at).map((x) => x[1]).join('');
  const done = now !== null && now >= end;
  const secs = (ms) => `${(ms / 1000).toFixed(1)} s`;
  const pane = (name, text, first) => (
    <div>
      <p class="case">{name}</p>
      <div class="context p9-pane">{now === null ? <p class="p9-idle">Nothing sent yet</p> : text ? <p>{text}</p> : <p class="p9-idle">Waiting{'.'.repeat(1 + (Math.floor(now / 400) % 3))}</p>}</div>
      <p class="sub">First words after {secs(first)}</p>
    </div>
  );
  return (
    <figure class="lab not-content">
      <p class="says">{run.q}</p>
      <div class="lab-top">
        <Seg label="Speed" options={[{ value: 1, label: 'As recorded' }, { value: 6, label: 'Six times faster' }]} value={speed} onChange={(v) => { cancelAnimationFrame(timer.current); setSpeed(v); setNow(null); }} />
        <button type="button" class="go" onClick={start} disabled={now !== null && !done}>{now === null ? 'Send the question' : 'Send it again'}</button>
      </div>
      <div class="p9-two">
        {pane('Shown when finished', done ? run.text : '', end)}
        {pane('Streamed', partial, run.first / speed)}
      </div>
      <p aria-live="polite">{done ? <><strong>Both finished after {secs(end)}.</strong> The model did exactly the same work.</> : now === null ? 'Send the question and notice when you start to read.' : secs(now)}</p>
    </figure>
  );
}
