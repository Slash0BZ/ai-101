import data from '../data/failures.json';
import Cases from './Cases.jsx';

const KINDS = [
  { id: 'invention', label: 'Hallucination', hint: 'Details with nothing behind them' },
  { id: 'flattery', label: 'Sycophancy', hint: 'It bends toward your opinion' },
  { id: 'stale', label: 'Old knowledge', hint: 'True once, not any more' },
  { id: 'uneven', label: 'Jagged skill', hint: 'An easy step it cannot do' },
];

export default function NameFailure() {
  return (
    <Cases kinds={KINDS} label="Kind of failure" ask="Which failure is this?"
      cases={data.map((c) => ({ ...c, body: <><div class="chat">{c.turns.map((t, i) => <p key={i} class={`says ${i % 2 ? 'bot' : ''}`}>{t}</p>)}</div><p class="sub"><strong>The facts:</strong> {c.truth}</p></> }))} />
  );
}
