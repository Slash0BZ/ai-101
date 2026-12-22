import { useState } from 'preact/hooks';
import data from '../../data/part8/speculate.json';
import { Seg, Slider, show } from '../ui.jsx';

/** Replays the real drafts: keep the tokens the large model agrees with, then add one of its own. */
function replay(run, k) {
  const { tokens, drafts } = run;
  const rounds = [];
  for (let p = 0; p < tokens.length;) {
    const draft = drafts[p].slice(0, k);
    let ok = 0;
    while (ok < draft.length && p + ok < tokens.length && draft[ok] === tokens[p + ok]) ok += 1;
    const own = tokens[p + ok];
    rounds.push({ kept: tokens.slice(p, p + ok), miss: ok < draft.length ? draft[ok] : null, own });
    p += ok + 1;
  }
  return rounds;
}

export default function Speculate() {
  const [id, setId] = useState(data.runs[0].id);
  const [k, setK] = useState(4);
  const run = data.runs.find((r) => r.id === id);
  const rounds = replay(run, k);
  const n = run.tokens.length;
  const kept = rounds.reduce((a, r) => a + r.kept.length, 0);
  return (
    <figure class="lab not-content">
      <div class="lab-top"><Seg label="Text" options={data.runs.map((r) => ({ value: r.id, label: r.label }))} value={id} onChange={setId} /></div>
      <Slider label="Tokens the small model guesses ahead" min={0} max={8} step={1} value={k} onInput={setK} />
      <p class="p8-spec">{rounds.map((r, i) => <span key={i}>{r.kept.map((t, j) => <i key={j}>{show(t)}</i>)}{r.miss !== null && <s>{show(r.miss)}</s>}{r.own !== undefined && <b>{show(r.own)}</b>}</span>)}</p>
      <p class="legend"><span><i class="p8-w" />guessed and accepted</span><span><i class="p8-miss" />first wrong guess</span><span><i class="new" />written by the large model</span></p>
      <p aria-live="polite"><strong>The large model ran {rounds.length} times to write {n} tokens.</strong> {k ? `${kept} of the ${n} came from the small model, and the text is exactly the same.` : 'Without guesses it runs once for every token.'}</p>
    </figure>
  );
}
