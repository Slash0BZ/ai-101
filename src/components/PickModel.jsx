import { useState } from 'preact/hooks';
import data from '../data/sizes.json';
import { Seg, Slider } from './ui.jsx';

const { models, tasks } = data;

export default function PickModel() {
  const [t, setT] = useState(tasks[0].id);
  const [bar, setBar] = useState(17);
  const task = tasks.find((x) => x.id === t);
  const n = task.items.length;
  const first = task.scores.findIndex((s) => s >= bar);
  const best = models[first];
  return (
    <figure class="lab not-content">
      <Seg label="Task" options={tasks.map((x) => ({ value: x.id, label: x.name }))} value={t} onChange={setT} />
      <Slider label="Good enough" min={10} max={n} step={1} value={bar} onInput={setBar} format={(v) => `${v} of ${n} right`} />
      <div class="race">
        <span class="goal" style={{ '--at': bar / n }} aria-hidden="true" />
        {models.map((m, i) => (
          <div key={m.id} class={i === first ? 'first' : task.scores[i] >= bar ? 'pass' : ''}>
            <b>{m.name}</b>
            <span class="track"><span style={{ width: `${(task.scores[i] / n) * 100}%` }} /></span>
            <output>{task.scores[i]}</output>
            <small>{m.gb} GB, {m.speed} words a second</small>
          </div>
        ))}
      </div>
      <p aria-live="polite">{best ? <><strong>{best.name} is the smallest that clears the bar.</strong> {first === models.length - 1 ? 'Nothing smaller will do here.' : `The largest model would be ${Math.round(models[models.length - 1].gb / best.gb)} times the size and ${(best.speed / models[models.length - 1].speed).toFixed(0)} times slower.`}</> : <><strong>None of the four clears the bar.</strong> Use a stronger model, change the task, or give the model a tool.</>}</p>
    </figure>
  );
}
