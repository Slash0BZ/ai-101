import { useState } from 'preact/hooks';
import { Seg } from '../ui.jsx';
import data from '../../data/part4/chain.json';

const TESTS = [['short', 'At most 25 words', 'Counted in the Spanish reply.'], ['clean', 'Only the reply', 'The output has no other text in it.'], ['lost', 'Names the loss', 'It says that meals or credits disappeared.'], ['safe', 'Promises nothing', 'It does not say what the dining hall is doing or will do.']];

export default function Chain() {
  const [mode, setMode] = useState('one');
  const [k, setK] = useState(0);
  const run = data[mode][k];
  return (
    <figure class="lab not-content">
      <div class="context p4-comments"><b>Comments about the dining hall</b>{data.comments.map((c) => <p key={c}>{c}</p>)}</div>
      <Seg label="How the job is given" value={mode} onChange={setMode} options={[{ value: 'one', label: 'One long prompt' }, { value: 'chain', label: 'Four short prompts' }]} />
      <ol class="p4-trip">
        {(mode === 'one' ? [{ ask: data.goal, out: run.out }] : data.steps.map((ask, i) => ({ ask, out: run.outs[i] }))).map((s, i) => (
          <li key={i} class="model"><p class="sub">{s.ask}</p><p class="p4-out-text">{s.out}</p></li>
        ))}
      </ol>
      <div class="p4-checks" aria-live="polite">
        {TESTS.map(([id, label, rule]) => <p key={id} class={`check ${run[id] ? '' : 'no'}`}><span>{run[id] ? '\u2713' : '\u2715'}</span><span class="grow"><strong>{label}</strong><small>{rule}</small><small>{data[mode].filter((r) => r[id]).length} of {data[mode].length} runs</small></span></p>)}
      </div>
      <div class="lab-foot"><button type="button" class="go" onClick={() => setK((k + 1) % data[mode].length)}>Show another run</button><p>Run {k + 1} of {data[mode].length}</p></div>
    </figure>
  );
}
