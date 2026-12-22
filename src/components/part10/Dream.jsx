import { useEffect, useRef, useState } from 'preact/hooks';
import long from '../../data/part10/world-long.json';
import short from '../../data/part10/world-short.json';
import { Seg } from '../ui.jsx';
import { load, N, next, real, start, WALL, WARM } from './world.js';

const nets = {};
const net = (id) => (nets[id] ??= load(id === 'long' ? long : short));
const KEYS = { ArrowLeft: 1, ArrowRight: 2, ArrowUp: 3, ArrowDown: 4 };
const PADS = [[3, 'Send the ball up', '\u2191'], [1, 'Send the ball left', '\u2190'], [2, 'Send the ball right', '\u2192'], [4, 'Send the ball down', '\u2193']];

const SAY = { hidden: 'The ball is behind the wall.', lost: 'The model has lost the ball.', extra: 'The model shows a ball that should be hidden.' };

function paint(canvas, f) {
  const g = canvas.getContext('2d'), img = g.createImageData(N, N);
  for (let i = 0; i < N * N; i++) {
    const x = i % N, w = x >= WALL[0] && x < WALL[1], v = Math.max(0, Math.min(1, f[i]));
    const from = w ? [134, 160, 236] : [20, 38, 94], to = [255, 216, 74];
    for (let c = 0; c < 3; c++) img.data[i * 4 + c] = from[c] + (to[c] - from[c]) * v;
    img.data[i * 4 + 3] = 255;
  }
  g.putImageData(img, 0, 0);
}

export default function Dream() {
  const [id, setId] = useState('short');
  const [going, setGoing] = useState(false);
  const [n, setN] = useState(0);
  const [gap, setGap] = useState(0);
  const key = useRef(0), s = useRef(), a = useRef(), b = useRef();
  const show = () => { if (a.current) { paint(a.current, s.current.truth); paint(b.current, s.current.dream); } };
  const step = () => {
    const k = key.current; key.current = 0;
    s.current = next(real(s.current, k), net(id), k);
    show(); setN(s.current.n - WARM); setGap(s.current.gap);
  };
  const reset = (v = id) => { setGoing(false); setId(v); s.current = start(net(v)); key.current = 0; setN(0); setGap(0); show(); };
  useEffect(() => reset(), []);
  useEffect(() => { if (!going) return undefined; const t = setInterval(step, 130); return () => clearInterval(t); }, [going, id]);
  const push = (k) => { key.current = k; if (!going) step(); };
  const down = (e) => { const k = KEYS[e.key]; if (!k) return; e.preventDefault(); push(k); };
  return (
    <figure class="lab not-content" onKeyDown={down}>
      <div class="lab-top">
        <Seg label="What the model has" value={id} onChange={reset} options={[{ value: 'short', label: 'Sees the last two frames' }, { value: 'long', label: 'Also keeps notes' }]} />
        <div class="lab-actions"><button type="button" onClick={() => reset()} disabled={!n}>Start over</button></div>
      </div>
      <div class="p10-worlds">
        <div><canvas ref={a} width={N} height={N} role="img" aria-label="The real world" /><b>The real world</b><small>A program with exact rules</small></div>
        <div><canvas ref={b} width={N} height={N} role="img" aria-label="The model's prediction" /><b>The model’s world</b><small>{id === 'short' ? 'Each frame is a guess from its own last two frames' : 'Each frame is a guess from the notes it keeps'}</small></div>
      </div>
      <div class="lab-foot">
        <button type="button" class="go" onClick={() => setGoing(!going)}>{going ? 'Pause' : n ? 'Continue' : 'Let it run'}</button>
        <div class="p10-pad" role="group" aria-label="Steer the ball">{PADS.map(([k, l, t]) => <button type="button" key={k} aria-label={l} onClick={() => push(k)}>{t}</button>)}</div>
        <p aria-live={going ? 'off' : 'polite'}><strong>Frame {n}.</strong> {n === 0 ? 'Both worlds start from the same picture.' : SAY[gap] ?? (gap < 0.8 ? 'The two worlds agree.' : `The balls are ${Math.max(1, Math.round(gap))} ${gap < 1.5 ? 'square' : 'squares'} apart.`)}</p>
      </div>
    </figure>
  );
}
