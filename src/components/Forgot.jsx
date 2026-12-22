import data from '../data/forgot.json';
import Cases from './Cases.jsx';

const KINDS = [
  { id: 'cut', label: 'Cut off', hint: 'It was said, then dropped to make room' },
  { id: 'never', label: 'Never sent', hint: 'It belongs to another conversation' },
  { id: 'summary', label: 'Lost in a summary', hint: 'A shorter version left it out' },
  { id: 'missed', label: 'There, but misused', hint: 'The model had it and still got it wrong' },
];

export default function Forgot() {
  return (
    <Cases kinds={KINDS} label="Why it forgot" ask="Read what the model was sent. Why did it get this wrong?"
      cases={data.map((c) => ({
        ...c,
        body: <>
          <p class="sub">{c.story}</p>
          <div class="chat"><p class="says">{c.q}</p><p class="says bot">{c.a}</p></div>
          <div class="context"><p><b>What the model was sent</b></p>{c.sent.map((s, i) => <p key={i}>{s.who && <b>{s.who}: </b>}{s.text}</p>)}</div>
        </>,
      }))} />
  );
}
