import { useState } from 'preact/hooks';
import data from '../../data/part8/rl.json';

const { group, rules } = data;

export default function OneStep() {
  const [on, setOn] = useState(['office']);
  const score = (x) => (on.length ? on.reduce((a, k) => a + (k === 'friendly' ? x.f : x.c[k] ? 1 : 0), 0) / on.length : 0);
  const scores = group.replies.map(score);
  const mean = scores.reduce((a, b) => a + b, 0) / scores.length;
  const flat = scores.every((s) => Math.abs(s - mean) < 1e-9);
  const toggle = (k) => setOn(on.includes(k) ? on.filter((x) => x !== k) : [...on, k]);
  return (
    <figure class="lab not-content">
      <div class="chat"><p class="says">{group.message}</p></div>
      <p class="sub">The {group.office} handles this. The model must tell the student so in one short sentence.</p>
      <div class="p8-rules" role="group" aria-label="What the reward counts">
        {rules.map((r) => <button type="button" key={r.id} aria-pressed={on.includes(r.id)} onClick={() => toggle(r.id)}>{r.label}</button>)}
      </div>
      <div class="p8-rolls">
        {group.replies.map((x, i) => {
          const d = scores[i] - mean;
          return (
            <div key={i} class={flat || Math.abs(d) < 0.005 ? '' : d > 0 ? 'up' : 'down'}>
              <p>{x.t}</p>
              <output><b>{scores[i].toFixed(2)}</b><small>{flat || Math.abs(d) < 0.005 ? 'no change' : d > 0 ? '\u25b2 more likely' : '\u25bc less likely'}</small></output>
            </div>
          );
        })}
      </div>
      <p aria-live="polite">{on.length === 0 ? 'With no rule there is no reward, and the model learns nothing.' : flat ? <><strong>Every reply scored the same.</strong> There is nothing to compare, so this group teaches nothing.</> : <><strong>The group average is {mean.toFixed(2)}.</strong> Replies above it become more likely and replies below it less likely.</>}</p>
    </figure>
  );
}
