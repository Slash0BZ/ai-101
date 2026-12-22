import { useState } from 'preact/hooks';
import runs from '../../data/part9/traces.json';
import { Seg } from '../ui.jsx';

const secs = (ms) => (ms < 100 ? '<0.1 s' : `${(ms / 1000).toFixed(1)} s`);

/** Four recorded requests. A dashboard sees four successes, and a trace shows which ones went wrong. */
export default function Traces() {
  const [view, setView] = useState('dash');
  const [id, setId] = useState(runs[0].id);
  const [span, setSpan] = useState('search');
  const [told, setTold] = useState({});
  const r = runs.find((x) => x.id === id);
  const longest = Math.max(...runs.map((x) => x.total));
  const s = r.spans.find((x) => x.id === span);
  return (
    <figure class="lab not-content">
      <Seg label="View" options={[{ value: 'dash', label: 'Server dashboard' }, { value: 'trace', label: 'Traces' }]} value={view} onChange={setView} />
      {view === 'dash' ? (
        <>
          <table class="p9-dash"><thead><tr><th>Request</th><th>Status</th><th>Time</th></tr></thead>
            <tbody>{runs.map((x, i) => <tr key={x.id}><td>{i + 1}</td><td>200 OK</td><td>{secs(x.total)}</td></tr>)}</tbody></table>
          <p>Four requests, no errors. One was slow. Were the answers any good? This view cannot tell you.</p>
        </>
      ) : (
        <>
          <Seg label="Request" options={runs.map((x, i) => ({ value: x.id, label: `Request ${i + 1}` }))} value={id} onChange={setId} />
          <div class="chat"><p class="says">{r.q}</p><p class="says bot">{r.answer}</p></div>
          <div class="p9-spans" role="group" aria-label="Steps of this request">
            {r.spans.map((x) => (
              <button type="button" key={x.id} aria-pressed={x.id === span} onClick={() => setSpan(x.id)}>
                <b>{x.name}</b>
                <span class="p9-span"><i style={{ left: `${(x.from / longest) * 100}%`, width: `max(3px, ${(x.ms / longest) * 100}%)` }} /></span>
                <output>{secs(x.ms)}</output>
              </button>
            ))}
          </div>
          <div class="p9-detail" aria-live="polite">{s.lines.map((l) => <p key={l}>{l}</p>)}</div>
          <div class="lab-foot"><button type="button" class="go" disabled={told[id]} onClick={() => setTold({ ...told, [id]: true })}>What is wrong here?</button><p aria-live="polite">{told[id] ? r.verdict : 'Tap the steps first, and decide for yourself.'}</p></div>
        </>
      )}
    </figure>
  );
}
