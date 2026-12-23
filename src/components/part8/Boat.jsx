import { useEffect, useMemo, useState } from 'preact/hooks';
import { Slider } from '../ui.jsx';
import { MAP, TARGET, TIME, plan } from './boat.js';

const C = 46;
const water = MAP.flatMap((row, y) => [...row].flatMap((c, x) => (c === '#' ? [] : [{ x, y, c }])));
const targets = water.filter((q) => q.c === 'T');
const start = water.find((q) => q.c === 'S'), finish = water.find((q) => q.c === 'F');
const mid = (v) => v * C + C / 2;

export default function Boat() {
  const [bonus, setBonus] = useState(0);
  const [cost, setCost] = useState(0);
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(false);
  const { path, finished } = useMemo(() => plan(bonus, cost), [bonus, cost]);
  const end = path.length - 1;
  useEffect(() => {
    if (!playing) return undefined;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { setI(end); setPlaying(false); return undefined; }
    const timer = setInterval(() => setI((k) => { if (k + 1 >= end) setPlaying(false); return Math.min(end, k + 1); }), 110);
    return () => clearInterval(timer);
  }, [playing, end]);
  const set = (f) => (v) => { f(v); setI(0); setPlaying(false); };
  const p = path[Math.min(i, end)], q = path[Math.max(0, Math.min(i, end) - 1)];
  const turn = Math.atan2(p.y - q.y, p.x - q.x) * 180 / Math.PI;
  return (
    <figure class="lab not-content">
      <div class="sliders">
        <Slider label="Points for finishing" min={0} max={300} step={50} value={bonus} onInput={set(setBonus)} />
        <Slider label="Points lost per move" min={0} max={6} step={1} value={cost} onInput={set(setCost)} />
      </div>
      <svg class="p8-boat" viewBox={`0 ${C * 0.5} ${MAP[0].length * C} ${(MAP.length - 0.5) * C}`} role="img" aria-label={`Map of the river. The boat has made ${i} moves and hit ${p.hits} targets.`}>
        {water.map((w) => <rect key={`${w.x},${w.y}`} x={w.x * C - 1} y={w.y * C - 1} width={C + 2} height={C + 2} />)}
        <text x={mid(start.x)} y={start.y * C - 6} text-anchor="middle">Start</text>
        <text x={finish.x * C - 8} y={mid(finish.y) + 6} text-anchor="end">Finish</text>
        <path class="flag" d={`M${finish.x * C + 6} ${mid(finish.y)}h${C - 12}`} />
        <polyline points={path.slice(0, i + 1).map((a) => `${mid(a.x)},${mid(a.y)}`).join(' ')} />
        {targets.map((t, k) => <g key={k} class={p.waits[k] ? 'gone' : 'target'}><circle cx={mid(t.x)} cy={mid(t.y)} r="14" /><circle cx={mid(t.x)} cy={mid(t.y)} r="6" class="eye" /></g>)}
        <g class="hull" transform={`translate(${mid(p.x)} ${mid(p.y)}) rotate(${turn})`}><path d="M-15 -9H4L17 0L4 9H-15Z" /></g>
      </svg>
      <div class="lab-foot">
        <button type="button" class="go" onClick={() => { setI(0); setPlaying(true); }}>{playing ? 'Racing' : 'Race'}</button>
        <p><strong>{p.score} points</strong> after {i} of {TIME} moves, {p.hits} targets hit</p>
      </div>
      <p class="p8-verdict" aria-live="polite">{i < end || playing
        ? `Each target pays ${TARGET} points and comes back after a few moves. Set the score, then start the race.`
        : !finished
          ? 'It never finished. It circles where the points are.'
          : end > 60
            ? `It finished, on move ${end}. Until then it kept circling, because the prize for finishing was not going anywhere.`
            : `It raced, and finished on move ${end}. Now that every move costs something, circling no longer pays.`}</p>
    </figure>
  );
}
