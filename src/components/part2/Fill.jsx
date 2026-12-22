import { useState } from 'preact/hooks';
import data from '../../data/part2/fill.json';
import { Seg, Slider } from '../ui.jsx';

const NAME = { exam: 'The exam', library: 'The library', rain: 'The rain' };

export default function Fill() {
  const [id, setId] = useState('exam');
  const [n, setN] = useState('1');
  const [k, setK] = useState(0);
  const t = data.find((x) => x.id === id);
  const frames = t.runs[n];
  const now = k === 0 ? null : frames[k - 1];
  const done = k === frames.length;
  return (
    <figure class="lab not-content">
      <div class="p2-axes">
        <div><p class="case">Text</p><Seg label="Text" options={data.map((x) => ({ value: x.id, label: NAME[x.id] }))} value={id} onChange={(v) => { setId(v); setK(0); }} /></div>
        <div><p class="case">Number of passes</p><Seg label="Number of passes" options={['1', '3', '9'].map((v) => ({ value: v, label: v }))} value={n} onChange={(v) => { setN(v); setK(0); }} /></div>
      </div>
      <p class="p2-fill" aria-live="polite">
        {t.before}{' '}
        {Array.from({ length: t.blanks }, (_, i) => <span key={i} class={!now ? 'blank' : now[i][1] ? 'set' : 'try'}>{now ? now[i][0].trim() : '\u00a0'}</span>)}
        {' '}{t.after.trim()}
      </p>
      <Slider label="Pass" min={0} max={frames.length} step={1} value={k} onInput={setK} format={(v) => `${v} of ${frames.length}`} />
      <p>{done ? (n === '1' ? 'All nine words were chosen at the same moment, so none of them could take the others into account.' : n === '3' ? 'Better, but words that were fixed together still clash.' : 'With nine passes, each word could react to the ones before it. Notice that the sentence was not filled in from left to right.') : k === 0 ? 'Nine blanks. The text on both sides is already known, which a left-to-right model could not use.' : 'White words are fixed. Outlined words are guesses that can still change.'}</p>
    </figure>
  );
}
