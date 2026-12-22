import { useState } from 'preact/hooks';
import { Seg } from '../ui.jsx';
import data from '../../data/part4/tools.json';

export default function ToolTrip() {
  const [n, setN] = useState(0);
  const [r, setR] = useState(data.results[0].id);
  const res = data.results.find((x) => x.id === r);
  const steps = [
    { who: 'app', title: 'Your app sends the question and a description of each function', body: <pre class="p4-code">{data.sent}</pre> },
    { who: 'model', title: 'The model writes a tool call and stops', body: <pre class="p4-code">{data.call}</pre> },
    { who: 'app', title: 'Your app checks the call, runs the lookup and adds the result', body: <><Seg label="What the lookup returns" options={data.results.map((x) => ({ value: x.id, label: x.label }))} value={r} onChange={setR} /><pre class="p4-code">{res.result}</pre></> },
    { who: 'model', title: 'The model reads everything again and answers', body: <><div class="chat"><p class="says bot">{res.answer}</p></div><p class="sub">{res.note}</p></> },
  ];
  return (
    <figure class="lab not-content">
      <div class="chat"><p class="says">{data.ask}</p></div>
      <ol class="p4-trip">
        {steps.slice(0, n + 1).map((s, i) => <li key={i} class={s.who}><b class="who">{s.who === 'app' ? 'Your code' : 'The model'}</b><h4>{s.title}</h4>{s.body}</li>)}
      </ol>
      <div class="lab-foot">
        {n < steps.length - 1 ? <button type="button" class="go" onClick={() => setN(n + 1)}>Next step</button>
          : <button type="button" class="go" onClick={() => { setN(0); setR(data.results[0].id); }}>Start again</button>}
        <p>{n < steps.length - 1 ? `Step ${n + 1} of ${steps.length}` : 'Go back up to step 3 and change what the lookup returns.'}</p>
      </div>
    </figure>
  );
}
