import { useState } from 'preact/hooks';
import data from '../data/skills.json';

export default function CanIt() {
  const [i, setI] = useState(0);
  const [g, setG] = useState({});
  const s = data[i];
  const mine = g[s.id];
  const done = Object.keys(g).length;
  const near = data.filter((x) => g[x.id] !== undefined && g[x.id] === (x.right >= 8)).length;
  return (
    <figure class="lab not-content">
      <div class="lab-top"><p class="case">Task {i + 1} of {data.length}</p>{done > 0 && <p class="case">{near} of {done} guessed right</p>}</div>
      <p class="tape small">{s.task}</p>
      {mine === undefined ? <><p class="sub">The model tried this ten times. Did it get at least eight right?</p>
        <div class="kinds"><button type="button" onClick={() => setG({ ...g, [s.id]: true })}>Yes, it can do that</button><button type="button" onClick={() => setG({ ...g, [s.id]: false })}>No, it struggles</button></div></>
        : <div class="reveal" aria-live="polite">
          <p class="dots" aria-label={`${s.right} of 10 right`}>{Array.from({ length: 10 }, (_, k) => <i key={k} class={k < s.right ? 'ok' : ''} />)}<strong>{s.right} of 10</strong></p>
          <pre class="typed">{s.sample}</pre>
          <p>{s.note}</p>
        </div>}
      <div class="skills">{data.map((x, k) => <button type="button" key={x.id} aria-label={`Task ${k + 1}`} aria-pressed={k === i} class={g[x.id] === undefined ? '' : x.right >= 8 ? 'ok' : 'no'} onClick={() => setI(k)}>{g[x.id] === undefined ? k + 1 : x.right}</button>)}</div>
      {mine !== undefined && i < data.length - 1 && <div><button type="button" class="go" onClick={() => setI(i + 1)}>Next task</button></div>}
      {done === data.length && <p><strong>Look at the row above.</strong> High and low scores sit side by side, and how hard a task feels to you did not predict which was which.</p>}
    </figure>
  );
}
