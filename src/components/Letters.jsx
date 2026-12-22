import { useState } from 'preact/hooks';
import data from '../data/letters.json';
import { Seg } from './ui.jsx';

const SETS = [{ value: 'famous', label: 'Famous puzzle words' }, { value: 'other', label: 'Everyday words' }];

export default function Letters() {
  const [set, setSet] = useState('famous');
  const words = data.filter((w) => w.set === set);
  const right = words.filter((w) => w.said === w.truth).length;
  return (
    <figure class="lab not-content">
      <div class="lab-top"><Seg label="Words" options={SETS} value={set} onChange={setSet} /><p class="case" aria-live="polite">{right} of {words.length} right</p></div>
      <div class="letters">
        {words.map((w) => (
          <div key={w.word} class={w.said === w.truth ? 'ok' : ''}>
            <p class="toks small" aria-label={w.word}>{w.tokens.map((t, i) => <span key={i}>{t}</span>)}</p>
            <p>How many <b>{w.letter}</b>? It says <strong>{w.said}</strong>{w.said !== w.truth && <>, but there {w.truth === 1 ? 'is' : 'are'} {w.truth || 'none'}</>}.</p>
          </div>
        ))}
      </div>
      <figcaption>Each box is one token as the model receives it. A yellow outline marks a wrong count.</figcaption>
    </figure>
  );
}
