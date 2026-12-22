import { useState } from 'preact/hooks';
import data from '../../data/part2/raters.json';

// A reward model with four features, trained live on the reader's choices.
const TRAITS = ['Length', 'Lists', 'Praise', 'Doubt'];
const { rounds, final } = data;
const learn = (picks) => {
  let w = [0, 0, 0, 0];
  for (let step = 0; step < 60; step++) {
    picks.forEach((p, i) => {
      const [a, b] = rounds[i].answers.map((x) => x.f);
      const d = a.map((v, k) => (p === 0 ? v - b[k] : b[k] - v));
      const chance = 1 / (1 + Math.exp(-d.reduce((s, v, k) => s + v * w[k], 0)));
      w = w.map((v, k) => v * 0.985 + 0.25 * (1 - chance) * d[k]);
    });
  }
  return w;
};
const reward = (w, f) => f.reduce((s, v, k) => s + v * w[k], 0);

export default function Rater() {
  const [picks, setPicks] = useState([]);
  const w = learn(picks);
  const n = picks.length;
  const max = Math.max(1, ...w.map(Math.abs));
  const ranked = final.answers.map((a) => ({ ...a, r: reward(w, a.f) })).sort((a, b) => b.r - a.r);
  const k = w.map((v, i) => [Math.abs(v), i]).sort((a, b) => b[0] - a[0])[0][1];
  const said = { true: ['longer answers', 'answers with lists', 'answers that praise the user', 'answers that admit doubt'], false: ['shorter answers', 'answers without lists', 'answers without praise', 'answers that sound certain'] }[w[k] > 0][k];
  return (
    <figure class="lab not-content">
      {n < rounds.length ? (
        <>
          <div class="lab-top"><p class="case">Which answer is better? Tap it.</p><p class="case">{n + 1} of {rounds.length}</p></div>
          <p class="says">{rounds[n].q}</p>
          <div class="p2-duel">{rounds[n].answers.map((a, i) => <button type="button" key={`${n}${i}`} onClick={() => setPicks([...picks, i])}>{a.t}</button>)}</div>
        </>
      ) : (
        <>
          <div class="lab-top"><p class="case">Your reward model has learned to prefer {said}</p><div class="lab-actions"><button type="button" onClick={() => setPicks([])}>Start over</button></div></div>
          <p>Now it scores four answers to a question it has never seen. Training pushes the chat model toward the one on top.</p>
          <p class="says">{final.q}</p>
          <ol class="p2-ranked">{ranked.map((a, i) => <li key={a.t} class={i === 0 ? 'win' : ''}><b>{a.r.toFixed(1).replace('-', '\u2212')}</b><p>{a.t}</p></li>)}</ol>
        </>
      )}
      <div class="p2-traits" role="img" aria-label="What the reward model has learned so far">{TRAITS.map((t, i) => (
        <div key={t}><span>{t}</span><span class="p2-mid"><i style={{ width: `${Math.abs(w[i]) / max * 50}%`, [w[i] < 0 ? 'right' : 'left']: '50%' }} /></span></div>
      ))}</div>
      <p class="sub">{n === 0 ? 'The bars show what the reward model has learned from you. Right means it likes the trait, left means it dislikes it.' : 'Right: the reward model likes this. Left: it dislikes this.'}</p>
    </figure>
  );
}
