import { useState } from 'preact/hooks';
import data from '../data/sizes.json';

const { models, tasks } = data;

export default function SizeBoard() {
  const [t, setT] = useState(2);
  const [m, setM] = useState(1);
  const [i, setI] = useState(0);
  const task = tasks[t];
  const run = task.items[i];
  const pick = (a, b) => { setT(a); setM(b); setI(Math.max(0, tasks[a].items.findIndex((x) => !x.runs[b].ok))); };
  return (
    <figure class="lab not-content">
      <table class="board sizes">
        <caption>Right answers out of {task.items.length}</caption>
        <thead><tr><td />{models.map((x) => <th scope="col" key={x.id}>{x.name}</th>)}</tr></thead>
        <tbody>
          {tasks.map((x, a) => (
            <tr key={x.id}><th scope="row">{x.name}</th>
              {models.map((y, b) => <td key={y.id}><button type="button" class={x.scores[b] >= 12 ? 'hi' : ''} aria-pressed={a === t && b === m} style={{ '--v': x.scores[b] / x.items.length }} onClick={() => pick(a, b)}>{x.scores[b]}</button></td>)}
            </tr>
          ))}
        </tbody>
      </table>
      <div class="sample">
        <p class="case">{task.name}, {models[m].name} model, question {i + 1}</p>
        <div class="twenty" role="group" aria-label="Question">{task.items.map((x, k) => <button type="button" key={k} class={x.runs[m].ok ? 'ok' : ''} aria-pressed={k === i} aria-label={`Question ${k + 1}, ${x.runs[m].ok ? 'right' : 'wrong'}`} onClick={() => setI(k)} />)}</div>
        <p class="ask">{run.q}</p>
        <p class={`check ${run.runs[m].ok ? '' : 'no'}`}><span>{run.runs[m].ok ? '\u2713' : '\u2715'}</span><span class="grow">{run.runs[m].text}</span></p>
        {!run.runs[m].ok && <p><strong>Right answer:</strong> {run.truth}</p>}
      </div>
    </figure>
  );
}
