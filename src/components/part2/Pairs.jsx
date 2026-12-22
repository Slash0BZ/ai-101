import { useState } from 'preact/hooks';
import data from '../../data/part2/embeddings.json';
import { Slider } from '../ui.jsx';

const { pairs } = data;
const NOTE = [
  'No shared words that matter, and still a high score. This is what embeddings are good at.',
  'One word reverses the meaning, and the score hardly notices.',
  'A person sees the link at once. The model sees it only faintly, but 0.38 can still be the best match in a list.',
  'The same words in a different order. For the model the two are almost identical.',
  'The same sentence in French. This small model learned from English, so it finds no link. A multilingual model would.',
  'The word “bank” is shared, but the rest of the sentence tells the model that these are two different banks.',
  'Twelve hours apart, and nearly the highest score on the list.',
  'Unrelated sentences land near zero, not at minus one.',
];
const strip = (bars) => bars.map((v, i) => `M${i + 0.5} 24V${(24 - Math.max(-24, Math.min(24, v / 6))).toFixed(1)}`).join('');

export default function Pairs() {
  const [i, setI] = useState(0);
  const [guess, setGuess] = useState(0.5);
  const [open, setOpen] = useState([]);
  const p = pairs[i];
  const shown = open.find((o) => o.i === i);
  const go = (k) => { setI(k); setGuess(open.find((o) => o.i === k)?.guess ?? 0.5); };
  const off = open.length ? open.reduce((n, o) => n + Math.abs(o.guess - pairs[o.i].score), 0) / open.length : 0;
  return (
    <figure class="lab not-content">
      <div class="lab-top">
        <div class="p2-nums" role="group" aria-label="Pair">{pairs.map((_, k) => <button type="button" key={k} aria-pressed={k === i} aria-label={`Pair ${k + 1}`} class={open.some((o) => o.i === k) ? 'done' : ''} onClick={() => go(k)}>{k + 1}</button>)}</div>
        <p class="case">{open.length ? `You are off by ${off.toFixed(2)} on average` : 'How alike are these?'}</p>
      </div>
      <div class="p2-two">{[p.a, p.b].map((t, k) => (
        <div key={k}><p>{t}</p><svg viewBox="0 0 384 48" preserveAspectRatio="none" role="img" aria-label="Its 384 numbers, drawn as bars"><path d={strip(p.bars[k])} /></svg></div>
      ))}</div>
      {shown ? (
        <div class="p2-scale" role="img" aria-label={`Your guess ${shown.guess.toFixed(2)}, the model ${p.score.toFixed(2)}`}>
          <i class="you" style={{ left: `${shown.guess * 100}%` }}><span>You {shown.guess.toFixed(2)}</span></i>
          <i class="it" style={{ left: `${Math.max(0, p.score) * 100}%` }}><span>Model {p.score.toFixed(2)}</span></i>
        </div>
      ) : <Slider label="Your guess, from 0 to 1" min={0} max={1} step={0.01} value={guess} onInput={setGuess} format={(v) => v.toFixed(2)} />}
      <div class="lab-foot" aria-live="polite">
        {shown ? <button type="button" class="go" onClick={() => go((i + 1) % pairs.length)}>Next pair</button> : <button type="button" class="go" onClick={() => setOpen([...open, { i, guess }])}>Show the score</button>}
        <p>{shown ? NOTE[i] : 'A score of 0 means unrelated and 1 means the same. Each strip is the embedding of the sentence above it: 384 numbers, one bar each.'}</p>
      </div>
    </figure>
  );
}
