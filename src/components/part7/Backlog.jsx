import { useState } from 'preact/hooks';
import { Slider } from '../ui.jsx';

const WEEKS = 26;

export default function Backlog() {
  const [made, setMade] = useState(3000);
  const [hours, setHours] = useState(5);
  // Reviews slow down and miss more above about 400 lines an hour.
  const read = Math.min(made, hours * 400);
  const all = made * WEEKS;
  const known = read * WEEKS;
  const W = 600;
  const H = 200;
  const max = 10000 * WEEKS;
  const y = (v) => H - (v / max) * H;
  const area = (v) => { const pts = Array.from({ length: WEEKS + 1 }, (_, i) => `${(i / WEEKS) * W} ${y(v * i)}`); return `M0 ${H} L${pts.join(' L')} L${W} ${H} Z`; };
  return (
    <figure class="lab p7-fig not-content">
      <div class="sliders">
        <Slider label="Lines the agents add in a week" value={made} min={500} max={10000} step={500} onInput={setMade} format={(v) => v.toLocaleString('en-US')} />
        <Slider label="Hours a week you spend reading them" value={hours} min={0} max={20} step={1} onInput={setHours} />
      </div>
      <svg class="p7-chart area" viewBox="0 -12 600 244" role="img" aria-label={`After half a year ${all} lines exist and ${known} have been read`}>
        <path class="made" d={area(made)} />
        <path class="read" d={area(read)} />
        <text x="0" y={H + 24}>Today</text><text x={W} y={H + 24} text-anchor="end">Half a year later</text>
      </svg>
      <div class="p7-stats" aria-live="polite">
        <p><b>{all.toLocaleString('en-US')}</b>lines written</p>
        <p><b><i class="p7-key ok" /> {known.toLocaleString('en-US')}</b>lines a person has read</p>
        <p><b><i class="p7-key bad" /> {Math.round((1 - known / all) * 100)}%</b>that nobody has read</p>
      </div>
    </figure>
  );
}
