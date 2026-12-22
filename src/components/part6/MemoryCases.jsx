import cases from '../../data/part6/memory-cases.json';
import Cases from '../Cases.jsx';

const KINDS = [
  { id: 'never', label: 'Never saved', hint: 'Maya said it, and nobody wrote it down' },
  { id: 'stale', label: 'Out of date', hint: 'It was true once' },
  { id: 'guess', label: 'A guess saved as fact', hint: 'She never said it that way' },
  { id: 'unused', label: 'Saved, but ignored', hint: 'The model had it and did not use it' },
];

export default function MemoryCases() {
  return (
    <Cases kinds={KINDS} label="What went wrong" ask="What went wrong with the memory?"
      cases={cases.map((c) => ({
        ...c,
        body: <>
          <p class="sub"><strong>What Maya once said:</strong> {c.said}</p>
          <div class="p6-memory"><p class="sub">What the assistant remembers</p><ul>{c.memory.map((m) => <li key={m}>{m}</li>)}</ul></div>
          <div class="chat"><p class="says">{c.q}</p><p class="says bot">{c.a}</p></div>
        </>,
      }))} />
  );
}
