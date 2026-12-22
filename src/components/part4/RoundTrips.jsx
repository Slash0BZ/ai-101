import { useState } from 'preact/hooks';
import { Seg, Slider } from '../ui.jsx';

export default function RoundTrips() {
  const [mode, setMode] = useState('one');
  const [n, setN] = useState(4);
  const [tool, setTool] = useState(0.8);
  const [think, setThink] = useState(1.5);
  const rows = [];
  const calls = [];
  let t = 0;
  const step = (len) => { rows.push([t, len]); t += len; };
  step(think);
  if (mode === 'one') for (let i = 0; i < n; i += 1) { calls.push([t, tool]); t += tool; step(think); }
  else { for (let i = 0; i < n; i += 1) calls.push([t, tool]); t += tool; step(think); }
  const top = think + n * (tool + think);
  const at = ([a, len]) => ({ left: `${(a / top) * 100}%`, width: `${(len / top) * 100}%` });
  return (
    <figure class="lab not-content">
      <Seg label="How the calls are made" value={mode} onChange={setMode} options={[{ value: 'one', label: 'One call at a time' }, { value: 'all', label: 'All calls at once' }]} />
      <div class="p4-lanes" role="img" aria-label={`${rows.length} model turns and ${n} lookups take ${t.toFixed(1)} seconds`}>
        <span>Model</span><div class="p4-lane">{rows.map((r, i) => <i key={i} class="m" style={at(r)} />)}</div>
        {calls.map((c, i) => <><span key={`s${i}`}>Lookup {i + 1}</span><div key={`l${i}`} class="p4-lane"><i style={at(c)} /></div></>)}
      </div>
      <p aria-live="polite"><strong>{t.toFixed(1)} seconds</strong>, with {rows.length} model turns. The model reads the whole conversation again on every turn.</p>
      <div class="sliders">
        <Slider label="Courses to look up" min={1} max={6} step={1} value={n} onInput={setN} />
        <Slider label="Time for one lookup" min={0.1} max={4} step={0.1} value={tool} onInput={setTool} format={(v) => `${v.toFixed(1)} s`} />
        <Slider label="Time for one model turn" min={0.5} max={4} step={0.1} value={think} onInput={setThink} format={(v) => `${v.toFixed(1)} s`} />
      </div>
    </figure>
  );
}
