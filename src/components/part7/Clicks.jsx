import { useState } from 'preact/hooks';
import { Seg } from '../ui.jsx';
import data from '../../data/part7/clicks.json';
import shot from '../../data/part7/portal.png';

export default function Clicks() {
  const [i, setI] = useState(0);
  const [view, setView] = useState('picture');
  const x = data.asks[i];
  const r = x[view];
  const px = (v, of) => `${(v / of) * 100}%`;
  return (
    <figure class="lab p7-fig not-content">
      <label class="pick"><span>The user says</span><select value={i} onChange={(e) => setI(Number(e.currentTarget.value))}>{data.asks.map((a, k) => <option key={a.id} value={k}>{a.ask}</option>)}</select></label>
      <Seg label="What the model gets" value={view} onChange={setView} options={[{ value: 'picture', label: 'A screenshot' }, { value: 'tree', label: 'The accessibility tree' }]} />
      {view === 'picture' ? (
        <div class="p7-shot">
          <img src={shot.src} width="1024" height="620" alt="A student portal with five courses, a Drop button beside each, a form to add a course and two reminder checkboxes" />
          <span class="goal" style={{ left: px(x.box.x, 1024), top: px(x.box.y, 620), width: px(x.box.w, 1024), height: px(x.box.h, 620) }} />
          {r.at.map(([a, b], k) => <i key={k} style={{ left: px(a, 1024), top: px(b, 620) }} />)}
        </div>
      ) : (
        <pre class="p7-tree">{data.tree.split('\n').map((l, k) => { const n = Number(l.match(/^\[(\d+)\]/)?.[1]); return <div key={k} class={`${n === x.ref ? 'goal' : ''} ${r.refs.includes(n) ? 'hit' : ''}`}>{l}</div>; })}</pre>
      )}
      <div class="p7-stats" aria-live="polite">
        <p><b>{r.ok} of 5</b>{view === 'picture' ? 'clicks on the right element' : 'answers with the right number'}</p>
        <p><b>{r.tokens.toLocaleString('en-US')}</b>tokens read for one click</p>
        <p><b>{data.total[view]} of 40</b>right over all eight requests</p>
      </div>
      <p class="sub">{view === 'picture' ? 'The outline marks the right element. The dots are the points the model chose.' : 'The outline marks the right element. The filled line is the one the model chose.'}</p>
    </figure>
  );
}
