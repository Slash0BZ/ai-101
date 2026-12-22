import { useState } from 'preact/hooks';
import data from '../../data/part5/graders.json';
import { Seg } from '../ui.jsx';

const clean = (s) => s.toLowerCase().replace(/\u202f|\u00a0/g, ' ').trim();
const NAMES = { exact: 'Exact match', has: 'Contains text', run: 'Run it', judge: 'Small model as judge', judge12: 'Larger model as judge' };

/** One set of recorded answers, five ways to grade it. The first two run here in the page. */
export default function GraderBench() {
  const [t, setT] = useState('fact');
  const [g, setG] = useState('exact');
  const [text, setText] = useState({});
  const task = data.tasks.find((x) => x.id === t);
  const typed = text[t] ?? task.has ?? '';
  const verdict = (a) => {
    if (g === 'exact') return clean(a.text) === clean(a.want ?? task.exact);
    if (g === 'has' && a.want) return clean(a.text).includes(clean(a.want));
    if (g === 'has') return clean(typed) !== '' && clean(a.text).includes(clean(typed));
    return a[g];
  };
  const usable = g !== 'run' || task.answers[0].run !== undefined;
  const rows = task.answers.map((a) => ({ ...a, says: usable && verdict(a) }));
  const miss = rows.filter((a) => a.says && !a.ok).length;
  const alarm = rows.filter((a) => !a.says && a.ok).length;
  return (
    <figure class="lab not-content">
      <Seg label="Task" value={t} onChange={setT} options={data.tasks.map((x) => ({ value: x.id, label: x.name }))} />
      <p>{task.ask}</p>
      <Seg label="Grader" value={g} onChange={setG} options={Object.entries(NAMES).map(([value, label]) => ({ value, label }))} />
      {g === 'exact' && <p class="sub">{task.exact ? <>Pass if the whole answer is exactly: <code>{task.exact}</code></> : 'Pass if the whole answer is exactly the name of the right group.'}</p>}
      {g === 'has' && !task.has && <p class="sub">Pass if the name of the right group appears anywhere in the answer.</p>}
      {g === 'has' && task.has && <label class="field">Pass if the answer contains<input class="p5-input" type="text" value={typed} onInput={(e) => setText({ ...text, [t]: e.currentTarget.value })} /></label>}
      {g === 'run' && <p class="sub">{usable ? 'Pass if the query, run on a small database, returns the right rows.' : 'There is nothing to run here. This grader needs code, a query or a calculation.'}</p>}
      {g.startsWith('judge') && <p class="sub">{task.judge}</p>}
      {usable && <p class="p5-score" aria-live="polite"><strong>{rows.length - miss - alarm} of {rows.length}</strong> verdicts match ours. It passed {miss} bad and failed {alarm} good.</p>}
      {usable && <table class="p5-verdicts"><thead><tr><th scope="col">Recorded answer</th><th scope="col">Ours</th><th scope="col">Grader</th></tr></thead>
        <tbody>{rows.map((a, i) => <tr key={i} class={a.says === a.ok ? '' : 'off'}><td class={t === 'sql' ? 'code' : ''}>{a.q && <span class="p5-q">{a.q}</span>}{a.text}{a.want && !a.ok && <small>We say {a.want}.</small>}{a.why && <small>{a.why}</small>}</td>{[a.ok, a.says].map((v, k) => <td key={k}><i class={v ? 'ok' : ''} role="img" aria-label={v ? 'Pass' : 'Fail'}>{v ? '\u2713' : '\u2715'}</i></td>)}</tr>)}</tbody></table>}
    </figure>
  );
}
