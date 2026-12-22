import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { Seg, Slider } from '../ui.jsx';
import { END, HZ, run } from './chunk.js';

const W = 600, H = 190, SIZES = [1, 2, 5, 10, 15, 25, 40, 60, 100, 150];
const X = (t) => 40 + (t / END) * (W - 50);
const Y = (p) => H - 24 - (p / 66) * (H - 40);
const line = (a) => a.map((p, i) => `${i ? 'L' : 'M'}${X(i / HZ).toFixed(1)} ${Y(p).toFixed(1)}`).join('');

export default function ActionChunk() {
  const [size, setSize] = useState(0);
  const [think, setThink] = useState(0.3);
  const [moves, setMoves] = useState(true);
  const [overlap, setOverlap] = useState(false);
  const [i, setI] = useState(END * HZ);
  const [playing, setPlaying] = useState(false);
  const chunk = SIZES[size];
  const r = useMemo(() => run({ chunk, think, moves, overlap }), [chunk, think, moves, overlap]);
  const timer = useRef();
  useEffect(() => {
    if (!playing) return undefined;
    timer.current = setInterval(() => setI((k) => { if (k + 3 >= END * HZ) { setPlaying(false); return END * HZ; } return k + 3; }), 60);
    return () => clearInterval(timer.current);
  }, [playing]);
  const set = (f) => (v) => { f(v); setPlaying(false); setI(END * HZ); };
  const waits = [];
  r.still.forEach((s, k) => { if (!s) return; const l = waits[waits.length - 1]; if (l && l[1] === k - 1) l[1] = k; else waits.push([k, k]); });

  return (
    <figure class="lab not-content">
      <div class="lab-top">
        <Seg label="The cup" value={moves} onChange={set(setMoves)} options={[{ value: false, label: 'Cup stays put' }, { value: true, label: 'Someone moves the cup' }]} />
        <button type="button" class="go" onClick={() => { setI(0); setPlaying(true); }}>{playing ? 'Playing' : 'Play'}</button>
      </div>
      <svg class="p10-table" viewBox="0 0 600 92" role="img" aria-label={`Gripper at ${Math.round(r.path[i])} centimeters, cup at ${r.cup[i]} centimeters`}>
        <line x1="20" x2="580" y1="80" y2="80" />
        <g class="cup" style={{ transform: `translateX(${40 + r.cup[i] * 8}px)` }}><path d="M-13 50h26l-4 30h-18z" /></g>
        <g class={r.still[i] ? 'arm wait' : 'arm'} style={{ transform: `translateX(${40 + r.path[i] * 8}px)` }}><path d="M0 0v24M-17 46v-14q0-8 8-8h18q8 0 8 8v14" />{r.still[i] && <text x="24" y="18">thinking</text>}</g>
      </svg>
      <svg class="p10-chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Position of the gripper and the cup over six seconds">
        {waits.map(([a, b]) => <rect key={a} class="wait" x={X(a / HZ)} width={Math.max(1, X((b + 1) / HZ) - X(a / HZ))} y="10" height={H - 34} />)}
        {[0, 1, 2, 3, 4, 5, 6].map((s) => <text key={s} x={X(s)} y={H - 6} text-anchor="middle">{s} s</text>)}
        <path class="goal" d={line(r.cup)} />
        <path class="main" d={line(r.path)} />
        <line class="now" x1={X(i / HZ)} x2={X(i / HZ)} y1="6" y2={H - 22} />
        <circle class="main-dot" cx={X(i / HZ)} cy={Y(r.path[i])} r="6" />
      </svg>
      <p class="legend"><span><i class="p10-k-main" />Gripper</span><span><i class="p10-k-goal" />Cup</span><span><i class="p10-k-wait" />Standing still, thinking</span></p>
      <div class="sliders">
        <Slider label="Moves per plan" min={0} max={SIZES.length - 1} step={1} value={size} onInput={set(setSize)} format={(v) => `${SIZES[v]} (${(SIZES[v] / HZ).toFixed(2)} s)`} />
        <Slider label="Thinking time per plan" min={0.02} max={0.5} step={0.02} value={think} onInput={set(setThink)} format={(v) => `${Math.round(v * 1000)} ms`} />
      </div>
      <Seg label="When to think" value={overlap} onChange={set(setOverlap)} options={[{ value: false, label: 'Stop to think' }, { value: true, label: 'Think while moving' }]} />
      <p aria-live="polite" class="p10-result">{r.done === null ? <><strong>It never settles on the cup in six seconds.</strong> </> : <><strong>On the cup after {r.done.toFixed(1)} seconds.</strong> </>}
        It stood still for {Math.round(r.idle * 100)}% of the time.</p>
    </figure>
  );
}
