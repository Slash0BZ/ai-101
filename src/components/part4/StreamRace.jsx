import { useEffect, useRef, useState } from 'preact/hooks';
import { Seg, Slider } from '../ui.jsx';
import reply from '../../data/part4/long-reply.json';

const PER = 4 / 3; // tokens per word, roughly
const LENGTHS = [{ value: 30, label: 'A sentence' }, { value: 90, label: 'A paragraph' }, { value: 240, label: 'A page' }];
const words = reply.text.split(/(?<=\s)/);

export default function StreamRace() {
  const [wait, setWait] = useState(1.5);
  const [speed, setSpeed] = useState(60);
  const [len, setLen] = useState(90);
  const [t, setT] = useState(null);
  const raf = useRef(0);
  const count = Math.min(len, words.length);
  const write = (count * PER) / speed;
  const total = wait + write;
  const stop = () => { cancelAnimationFrame(raf.current); setT(null); };
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  const change = (f) => (v) => { stop(); f(v); };
  const go = () => {
    cancelAnimationFrame(raf.current);
    const from = performance.now();
    const tick = (now) => {
      const s = Math.max(0, (now - from) / 1000);
      setT(Math.min(s, total));
      if (s < total) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  };
  const shown = t === null ? 0 : Math.max(0, Math.min(count, Math.floor(((t - wait) * speed) / PER)));
  const text = words.slice(0, count);
  const pane = (title, n) => (
    <div class="p4-pane"><p class="case">{title}</p><div>{n > 0 ? text.slice(0, n).join('') : <span class="p4-wait">{t === null ? 'Not sent yet' : 'Waiting\u2026'}</span>}</div></div>
  );
  return (
    <figure class="lab not-content">
      <div class="sliders">
        <Slider label="Time to first token" min={0.2} max={8} step={0.1} value={wait} onInput={change(setWait)} format={(v) => `${v.toFixed(1)} s`} />
        <Slider label="Tokens per second" min={10} max={300} step={5} value={speed} onInput={change(setSpeed)} />
      </div>
      <Seg label="Length of the answer" options={LENGTHS} value={len} onChange={change(setLen)} />
      <div class="p4-panes">{pane('Streaming', shown)}{pane('All at once', t !== null && t >= total ? count : 0)}</div>
      <div class="p4-time" role="img" aria-label={`${wait.toFixed(1)} seconds of waiting, then ${write.toFixed(1)} seconds of writing`}>
        <i class="w" style={{ flex: wait }} /><i class="r" style={{ flex: write }} />{t !== null && <b style={{ left: `${(t / total) * 100}%` }} />}
      </div>
      <div class="lab-foot">
        <button type="button" class="go" onClick={go}>{t === null ? 'Send the question' : 'Send again'}</button>
        <p>Waiting takes <strong>{wait.toFixed(1)} s</strong> and writing takes <strong>{write.toFixed(1)} s</strong>. With streaming you start reading after {wait.toFixed(1)} s, and without it after {total.toFixed(1)} s.</p>
      </div>
    </figure>
  );
}
