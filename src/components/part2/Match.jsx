import { useState } from 'preact/hooks';
import data from '../../data/part2/attention.json';

const { match, sentences } = data;
const words = sentences.find((s) => s.id === match.sentence).words.slice(0, match.at + 1).map((w) => w.trim());
const STEPS = [
  { t: 'Compare', d: 'The query from “are” is compared with the key of every word so far. A higher score means a better match.' },
  { t: 'Turn into shares', d: 'Softmax, the same formula that turns scores into chances for the next token, makes them add up to 100%.' },
  { t: 'Mix the values', d: 'Each word hands over its value in proportion to its share. The result is added to “are”, which now carries information about “keys”.' },
];
const lo = Math.min(...match.scores), hi = Math.max(...match.scores);

export default function Match() {
  const [step, setStep] = useState(0);
  return (
    <figure class="lab not-content">
      <div class="p2-steps" role="group" aria-label="Step">{STEPS.map((s, i) => <button type="button" key={s.t} aria-pressed={i === step} onClick={() => setStep(i)}><i>{i + 1}</i>{s.t}</button>)}</div>
      <div class="p2-match">
        {words.map((w, i) => (
          <div key={i} class={i === words.length - 1 ? 'self' : ''}>
            <b>{w}</b>
            <span class="track"><span style={{ width: step === 0 ? `${((match.scores[i] - lo) / (hi - lo)) * 96 + 4}%` : `${Math.max(match.shares[i] * 100 / 0.5, 1)}%` }} /></span>
            <output>{step === 0 ? match.scores[i].toFixed(1).replace('-', '\u2212') : `${Math.round(match.shares[i] * 100)}%`}</output>
          </div>
        ))}
      </div>
      {step === 2 && <p class="p2-mix" aria-hidden="true">{words.map((w, i) => <span key={i} style={{ flexGrow: match.shares[i], opacity: 0.45 + match.shares[i] }}>{match.shares[i] > 0.05 ? w : ''}</span>)}</p>}
      <p aria-live="polite">{STEPS[step].d}</p>
    </figure>
  );
}
