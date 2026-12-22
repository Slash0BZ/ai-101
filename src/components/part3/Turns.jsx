import { useMemo, useState } from 'preact/hooks';
import calls from '../../data/part3/turns.json';
import { Seg, Slider } from '../ui.jsx';
import { useClip, PlayButton } from './sound.jsx';

/** When would the assistant start talking? Same rule for every caller. */
function decide(c, policy, wait) {
  for (const p of c.pauses) {
    const after = policy === 'model' && p.p > 0.5 ? 0.3 : wait;
    if (p.len === null || p.len > after) return { at: p.at + after, early: p.len !== null, after };
  }
}

export default function Turns() {
  const [policy, setPolicy] = useState('silence');
  const [wait, setWait] = useState(0.6);
  const [i, setI] = useState(0);
  const c = calls[i];
  const all = useMemo(() => calls.map((x) => decide(x, policy, wait)), [policy, wait]);
  const cut = all.filter((d) => d.early).length;
  const lag = all.filter((d) => !d.early);
  const mean = lag.length ? lag.reduce((a, d) => a + d.after, 0) / lag.length : null;
  const d = all[i];
  const clip = useClip(`turn-${c.id}.mp3`);
  const view = Math.min(c.secs, c.pauses[c.pauses.length - 1].at + 2.6);
  const x = (t) => `${(t / view) * 100}%`;
  const bars = c.wave.slice(0, Math.round(c.wave.length * view / c.secs));
  return (
    <figure class="lab not-content">
      <div class="lab-top"><Seg label="Rule" value={policy} onChange={setPolicy} options={[{ value: 'silence', label: 'Wait for silence' }, { value: 'model', label: 'Add an end-of-turn model' }]} /></div>
      <Slider label={policy === 'silence' ? 'Start talking after a silence of' : 'If the model says “not finished”, wait up to'} min={0.2} max={2} step={0.1} value={wait} onInput={(v) => setWait(Math.round(v * 10) / 10)} format={(v) => `${v.toFixed(1)} s`} />
      <div class="p3-score" aria-live="polite">
        <p><b>{cut} of {calls.length}</b> callers interrupted</p>
        <p><b>{mean === null ? 'none' : `${mean.toFixed(1)} s`}</b> average wait for the others</p>
      </div>
      <div class="p3-callers" role="group" aria-label="Caller">
        {calls.map((k, j) => <button type="button" key={k.id} aria-pressed={i === j} class={all[j].early ? 'cut' : ''} onClick={() => setI(j)}><span class="sr-only">Caller </span>{j + 1}<span class="sr-only">{all[j].early ? ', interrupted' : ', heard out'}</span></button>)}
      </div>
      <p class="tape small">{c.parts.map((p, j) => <span key={j}>{p}{j < c.parts.length - 1 && <span class="p3-gap"> {c.pauses[j] ? `${gapAfter(c, j).toFixed(1)} s` : ''} </span>}</span>)}</p>
      <div class="p3-track">
        <div class="p3-wave" aria-hidden="true">{bars.map((v, j) => <i key={j} class={j / bars.length * view > d.at ? 'late' : ''} style={{ height: `${Math.max(3, v * 130)}%` }} />)}</div>
        {policy === 'model' && c.pauses.map((p, j) => <span key={j} class="p3-p" style={{ left: x(p.at) }}>{Math.round(p.p * 100)}%</span>)}
        <span class={`p3-cut ${d.at / view > 0.7 ? 'left' : ''}`} style={{ left: x(d.at) }}><b>Assistant talks</b></span>
        {clip.on && <i class="p3-head" style={{ left: x(clip.t) }} />}
      </div>
      <div class="lab-foot">
        <PlayButton clip={clip} label="Listen" />
        <p>{d.early ? <>The assistant talks over caller {i + 1}, who had only paused.</> : <>Caller {i + 1} finishes. The assistant answers after {d.after.toFixed(1)} seconds.</>}</p>
      </div>
      {policy === 'model' && <figcaption>The percentages are the model’s belief that the caller has finished, taken 0.2 seconds into each silence. Above 50%, the assistant starts talking.</figcaption>}
    </figure>
  );
}
/** The inserted pause between part j and part j + 1: the j-th gap of at least 0.5 s. */
const gapAfter = (c, j) => c.pauses.filter((p) => p.len >= 0.5)[j]?.len ?? 0;
