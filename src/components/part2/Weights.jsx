import { useState } from 'preact/hooks';
import { Slider } from '../ui.jsx';

// A toy with one unit and three inputs. The reader does by hand what training does.
const INPUTS = ['Exclamation marks', 'Has a link', 'Sender is known'];
const MAIL = [
  { t: 'YOU WON!!! Claim here: prize.example', x: [3, 1, 0], spam: true },
  { t: 'Notes from today: docs.example/notes', x: [0, 1, 1], spam: false },
  { t: 'Happy birthday!!!', x: [3, 0, 1], spam: false },
  { t: 'Reset your password at bank.example', x: [0, 1, 0], spam: true },
  { t: 'Is the room free at 3?', x: [0, 0, 0], spam: false },
  { t: 'We won the final!!! Photos: pics.example', x: [3, 1, 1], spam: false },
];

export default function Weights() {
  const [w, setW] = useState([1, 0, 0]);
  const sum = (m) => m.x.reduce((n, v, i) => n + v * w[i], 0);
  const right = MAIL.filter((m) => (sum(m) > 0) === m.spam).length;
  return (
    <figure class="lab not-content">
      <div class="lab-top"><p class="case">Set three weights so that all six messages are sorted correctly</p><p class="case">{right} of 6</p></div>
      <div class="sliders">{INPUTS.map((n, i) => <Slider key={n} label={n} min={-5} max={5} step={1} value={w[i]} onInput={(v) => setW(w.map((o, k) => (k === i ? v : o)))} />)}</div>
      <div class="p2-mail">
        {MAIL.map((m) => {
          const s = sum(m); const ok = (s > 0) === m.spam;
          return (
            <div key={m.t} class={ok ? 'ok' : 'no'}>
              <p>{m.t}</p>
              <code>{m.x.map((v, i) => `${v}×${w[i] < 0 ? `(${w[i]})` : w[i]}`).join(' + ')} = {s}</code>
              <b>{s > 0 ? 'Spam' : 'Fine'}<i>{ok ? '\u2713' : '\u2715'}</i></b>
            </div>
          );
        })}
      </div>
      <p aria-live="polite">{right === 6 ? 'All six are right. These three numbers now hold a rule that nobody wrote down: a link is suspicious unless you know the sender.' : 'A total above zero means spam. If a message is wrong, ask which of its inputs should count for more, or against.'}</p>
    </figure>
  );
}
