import cases from '../../data/part6/memory-cases.json';
import Cases from '../Cases.jsx';

const KINDS = [
  { id: 'never', label: 'Never saved', hint: 'Maya said it, and nobody wrote it down' },
  { id: 'stale', label: 'Out of date', hint: 'It was true once' },
  { id: 'guess', label: 'A guess saved as fact', hint: 'She never said it that way' },
  { id: 'private', label: 'Used where it does not belong', hint: 'True, but not for this' },
];

export default function MemoryCases() {
  return (
    <Cases kinds={KINDS} label="What went wrong" ask="What went wrong with the memory?"
      cases={cases.map((c) => ({
        ...c,
        body: <>
          <p class="sub"><strong>What Maya once said:</strong> {c.said}</p>
          <div class="context"><p><b>What the assistant remembers</b></p>{c.memory.map((m) => <p key={m}>{m}</p>)}</div>
          <div class="chat"><p class="says">{c.q}</p><p class="says bot">{c.a}</p></div>
        </>,
      }))} />
  );
}
