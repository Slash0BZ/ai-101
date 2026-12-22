import { useState } from 'preact/hooks';
import { Seg } from '../ui.jsx';
import data from '../../data/part7/workers.json';

const NAMES = { one: 'One agent, page by page', together: 'One call with all pages', many: 'Twelve workers' };

export default function Workers() {
  const [id, setId] = useState('one');
  const w = data.ways[id];
  const lanes = Math.max(...w.bars.map((b) => b.lane)) + 1;
  const top = Math.max(...Object.values(data.ways).map((x) => x.wall));
  return (
    <figure class="lab p7-fig not-content">
      <Seg label="Setup" value={id} onChange={setId} options={Object.entries(NAMES).map(([value, label]) => ({ value, label }))} />
      <p class="sub">{w.how}</p>
      <div class={`p7-lanes${lanes === 1 ? ' single' : ''}`} role="img" aria-label={`${w.bars.length} model calls, finished after ${Math.round(w.wall)} seconds`}>
        {w.bars.map((b, i) => <span key={i} style={{ left: `${(b.at / top) * 100}%`, width: `${Math.max(0.6, (b.s / top) * 100)}%`, top: `${(b.lane * 100) / lanes}%`, height: `calc(${100 / lanes}% - 3px)` }} />)}
      </div>
      <div class="p7-stats" aria-live="polite">
        <p><b>{Math.round(w.wall)} s</b>until the list is ready</p>
        <p><b>{w.read.toLocaleString('en-US')}</b>tokens read in total</p>
        <p><b>{w.longest.toLocaleString('en-US')}</b>tokens in the longest call</p>
        <p><b>{w.right} of 12</b>limits right</p>
      </div>
      <details class="p7-more"><summary>Compare the twelve answers</summary>
        <ul class="p7-pairs">{data.pages.map((p, i) => <li key={p.id}><b>{p.title}</b><span class={w.lines[i].ok ? '' : 'no'}>{w.lines[i].ok ? '\u2713' : '\u2715'} {w.lines[i].text}</span></li>)}</ul></details>
    </figure>
  );
}
