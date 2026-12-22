import { useState } from 'preact/hooks';
import data from '../data/window.json';
import { Slider } from './ui.jsx';

const { system, turns, question, answers } = data;
const asked = question.tokens + system.tokens;
// Whole turns are kept from the newest backwards until the next one would not fit.
const sizes = turns.map((_, i) => asked + turns.slice(turns.length - i - 1).reduce((n, t) => n + t.ut + t.mt, 0));
const all = sizes[sizes.length - 1];

export default function Window() {
  const [size, setSize] = useState(Math.ceil(all / 20) * 20);
  const kept = sizes.filter((n) => n <= size).length;
  const cut = turns.length - kept;
  const a = answers[kept];
  return (
    <figure class="lab not-content">
      <Slider label="Context window" min={Math.ceil(asked / 20) * 20} max={Math.ceil(all / 20) * 20} step={20} value={size} onInput={setSize} format={(v) => `${v} tokens`} />
      <div class="window">
        <p class="pinned"><b>Instructions from the app</b> {system.text}</p>
        {turns.map((t, i) => (
          <div key={i} class={i < cut ? 'gone' : ''}>
            <p class="says">{t.u}</p>
            <p class="says bot">{t.m}</p>
          </div>
        ))}
        <div><p class="says">{question.text}</p></div>
      </div>
      <div class="lab-foot verdict-row">
        <p class={`check ${a.ok ? '' : 'no'}`} aria-live="polite"><span>{a.ok ? '\u2713' : '\u2715'}</span><span class="grow"><strong>{a.text}</strong><br />{cut === 0 ? 'Everything fits, so the model can read that Maya takes 14 credits.' : a.ok ? 'The first message is still inside the window.' : `The oldest ${cut === 1 ? 'exchange has' : `${cut} exchanges have`} been cut to make room. The 14 credits went with ${cut === 1 ? 'it' : 'them'}.`}</span></p>
      </div>
    </figure>
  );
}
