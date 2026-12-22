import { useEffect, useRef, useState } from 'preact/hooks';
import story from '../data/tree-story.json';
import fact from '../data/tree-fact.json';
import { Seg, pct, show } from './ui.jsx';

const TREES = { story, fact };
const STEPS = ['Read all the text so far', 'Score every possible token', 'Pick one', 'Add it to the text'];
const reduced = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

export default function TokenLoop() {
  const [name, setName] = useState('story');
  const [path, setPath] = useState([]);
  const [stage, setStage] = useState(1);
  const [chosen, setChosen] = useState(null);
  const timers = useRef([]);
  const tree = TREES[name];
  const at = (p) => tree.nodes[p.join('.')];
  const options = at(path);
  const picked = path.map((i, d) => at(path.slice(0, d))[i]);
  const chance = picked.reduce((a, [, p]) => a * p, 1);
  const shown = options ? options.reduce((a, [, p]) => a + p, 0) : 0;

  const stop = () => { timers.current.forEach(clearTimeout); timers.current = []; setChosen(null); setStage(1); };
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const reset = (n = name) => { stop(); setName(n); setPath([]); };

  function pick(i) {
    if (chosen !== null) return;
    if (reduced()) { setPath([...path, i]); return; }
    setChosen(i); setStage(2);
    timers.current = [
      setTimeout(() => setStage(3), 420),
      setTimeout(() => { setPath([...path, i]); setChosen(null); setStage(0); }, 760),
      setTimeout(() => setStage(1), 1180),
    ];
  }
  function sample() {
    let r = Math.random() * shown;
    for (let i = 0; i < options.length; i++) { r -= options[i][1]; if (r <= 0) return pick(i); }
    pick(options.length - 1);
  }

  return (
    <figure class="lab not-content">
      <div class="lab-top">
        <Seg label="Starting text" value={name} onChange={reset} options={[{ value: 'story', label: 'Start a story' }, { value: 'fact', label: 'State a fact' }]} />
        <div class="lab-actions">
          <button type="button" onClick={() => { stop(); setPath(path.slice(0, -1)); }} disabled={!path.length}>Undo</button>
          <button type="button" onClick={() => reset()} disabled={!path.length}>Start over</button>
        </div>
      </div>
      <p class="tape" aria-live="polite">
        <span>{tree.prompt}</span>
        {picked.map(([t], i) => <mark key={i} class={i === picked.length - 1 ? 'new' : ''}>{t}</mark>)}
        {options && <i class="caret" aria-hidden="true" />}
      </p>
      <ol class="loop" aria-label="The loop">
        {STEPS.map((s, i) => <li key={s} class={i === stage && options ? 'on' : ''}>{s}</li>)}
      </ol>
      {options ? (
        <>
          <div class="bars">
            {options.map(([t, p], i) => (
              <button type="button" class={`bar ${chosen === i ? 'on' : ''}`} key={`${path.join('.')}-${i}`} onClick={() => pick(i)} aria-label={`Pick ${t.trim()}, ${pct(p)}`}>
                <code>{show(t)}</code><span class="track"><span style={{ width: `${Math.max(p * 100, 0.4)}%` }} /></span><b>{pct(p)}</b>
              </button>
            ))}
            <div class="bar rest"><code>others</code><span class="track"><span style={{ width: `${(1 - shown) * 100}%` }} /></span><b>{pct(1 - shown)}</b></div>
          </div>
          <div class="lab-foot">
            <button type="button" class="go" onClick={sample} disabled={chosen !== null}>Let chance pick</button>
            <p>{path.length ? <>The model gave this exact continuation a <strong>1 in {Math.round(1 / chance).toLocaleString('en-US')}</strong> chance.</> : 'Tap any token to choose it yourself, or let chance pick by weight.'}</p>
          </div>
        </>
      ) : (
        <div class="lab-foot">
          <button type="button" class="go" onClick={() => reset()}>Write another</button>
          <p>Six tokens, six separate choices. The model gave this exact continuation a <strong>1 in {Math.round(1 / chance).toLocaleString('en-US')}</strong> chance.</p>
        </div>
      )}
    </figure>
  );
}
