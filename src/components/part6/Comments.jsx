import { useState } from 'preact/hooks';
import data from '../../data/part6/comments.json';
import { Seg } from '../ui.jsx';

const counts = data.themes.map((t) => [t, data.labels.filter((l) => l === t).length]).sort((a, b) => (a[0] === 'other') - (b[0] === 'other') || b[1] - a[1]);

export default function Comments() {
  const [mode, setMode] = useState('top');
  const [hot, setHot] = useState(data.top[0]);
  const all = mode === 'all';
  const [theme, setTheme] = useState(null);
  const lit = (i) => (all ? !theme || data.labels[i] === theme : data.top.includes(i));
  return (
    <figure class="lab not-content">
      <p class="tape small">{data.q}</p>
      <Seg label="How to answer" value={mode} onChange={(m) => { setMode(m); setTheme(null); }} options={[{ value: 'top', label: 'Search, send the top five' }, { value: 'all', label: 'Read all 40 in advance' }]} />
      <div class="p6-wall" role="group" aria-label="Forty student comments">{data.comments.map((c, i) => <button type="button" key={i} class={lit(i) ? 'lit' : ''} aria-pressed={hot === i} aria-label={c} title={c} onClick={() => setHot(i)} onPointerEnter={() => setHot(i)} />)}</div>
      <p class="p6-quote">“{data.comments[hot]}”{all && <span> Sorted under {data.labels[hot]}.</span>}</p>
      {all && <div class="bars">{counts.map(([t, n]) => <button type="button" class={`bar ${theme === t ? 'on' : ''}`} key={t} aria-pressed={theme === t} onClick={() => setTheme(theme === t ? null : t)}><span>{t}</span><span class="track"><span style={{ width: `${(n / counts[0][1]) * 100}%` }} /></span><b>{n}</b></button>)}</div>}
      <div class="p6-end" aria-live="polite"><p class="sub">The model’s answer</p><p class="tape small">{all ? data.all : data.rag}</p>
        <p class={`check ${all ? 'yes' : 'no'}`}><span aria-hidden="true">{all ? '✓' : '✕'}</span><span class="grow">{all ? data.noteAll : data.noteTop}</span></p></div>
    </figure>
  );
}
