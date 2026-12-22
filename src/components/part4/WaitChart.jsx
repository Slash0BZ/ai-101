import { useState } from 'preact/hooks';
import { Seg } from '../ui.jsx';
import data from '../../data/part4/wait.json';

const top = Math.max(...data.map((d) => d.fresh));

export default function WaitChart() {
  const [mode, setMode] = useState('fresh');
  return (
    <figure class="lab not-content">
      <Seg label="The text is" value={mode} onChange={setMode} options={[{ value: 'fresh', label: 'New to the model' }, { value: 'read', label: 'Already read once' }]} />
      <p class="case">Seconds until the first token</p>
      <div class="bars">{data.map((d) => (
        <div class="bar wide" key={d.tokens}><span>{d.tokens.toLocaleString('en-US')} tokens</span><span class="track"><span style={{ width: `${(d[mode] / top) * 100}%` }} /></span><b>{d[mode].toFixed(1)}</b></div>
      ))}</div>
      <figcaption>{mode === 'fresh' ? 'Ten times as much text means about ten times the wait.' : 'The model kept its work from the first time, so only the end of the text had to be read.'}</figcaption>
    </figure>
  );
}
