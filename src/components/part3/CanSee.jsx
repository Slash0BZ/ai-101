import { useState } from 'preact/hooks';
import data from '../../data/part3/see.json';
import { media } from './media.js';

export default function CanSee() {
  const [at, setAt] = useState([1, 3]);
  const task = data[at[0]];
  const it = task.items[at[1]];
  return (
    <figure class="lab not-content">
      <div class="p3-board">
        {data.map((t, r) => (
          <div key={t.id}><span>{t.name}</span>
            <div role="group" aria-label={t.name}>{t.items.map((i, c) => <button type="button" key={c} class={i.ok ? 'ok' : ''} aria-pressed={at[0] === r && at[1] === c} aria-label={`Picture ${c + 1}, ${i.ok ? 'right' : 'wrong'}`} onClick={() => setAt([r, c])} />)}</div>
            <b>{t.items.filter((i) => i.ok).length} of {t.items.length}</b></div>
        ))}
      </div>
      <div class="p3-look">
        <img src={media(`${it.img}.webp`)} alt={`${task.name}. The right answer is ${it.truth}.`} width="360" height="360" />
        <div aria-live="polite">
          <p class="tape small">{it.q}</p>
          <dl><dt>Right answer</dt><dd>{it.truth}</dd><dt>The model</dt><dd class={it.ok ? '' : 'bad'}>{it.a}</dd></dl>
        </div>
      </div>
      <figcaption>White squares are right answers. Tap a square to see the picture and the answer.</figcaption>
    </figure>
  );
}
