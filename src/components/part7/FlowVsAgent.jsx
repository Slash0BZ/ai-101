import { useState } from 'preact/hooks';
import rows from '../../data/part7/flow.json';

export default function FlowVsAgent() {
  const [i, setI] = useState(0);
  const r = rows[i];
  const good = (k) => rows.filter((x) => x[k].ok).length;
  const calls = (k) => rows.reduce((a, x) => a + x[k].calls, 0);
  const cell = (x) => <span class={`p7-mark ${x.ok ? 'ok' : ''}`}>{x.ok ? '\u2713' : '\u2715'}</span>;
  return (
    <figure class="lab p7-fig not-content">
      <div class="p7-table" role="group" aria-label="Seven jobs">
        <div class="head"><span>Job</span><span>Workflow</span><span>Agent</span></div>
        {rows.map((x, k) => <button type="button" key={x.id} aria-pressed={k === i} onClick={() => setI(k)}><span>{x.ask}</span>{cell(x.flow)}{cell(x.agent)}</button>)}
        <div class="foot"><span>Jobs done right</span><b>{good('flow')} of 7</b><b>{good('agent')} of 7</b></div>
        <div class="foot"><span>Model calls</span><b>{calls('flow')}</b><b>{calls('agent')}</b></div>
      </div>
      <div class="p7-two" aria-live="polite">
        <div><p class="case">Workflow</p><p class="sub">Searched for “{r.flow.query}”, read {r.flow.pages.length || 'no'} {r.flow.pages.length === 1 ? 'page' : 'pages'}, then answered.</p><p>{r.flow.answer}</p></div>
        <div><p class="case">Agent</p><p class="sub">{r.agent.tools.length ? `Used ${r.agent.tools.join(', ')}.` : 'Used no tools.'}</p><p>{r.agent.answer}</p></div>
      </div>
      <p class="sub"><strong>What a good result needs:</strong> {r.need}</p>
    </figure>
  );
}
