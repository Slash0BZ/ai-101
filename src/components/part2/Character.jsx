import { useState } from 'preact/hooks';
import data from '../../data/part2/character.json';
import { Seg } from '../ui.jsx';

export default function Character() {
  const [i, setI] = useState(0);
  return (
    <figure class="lab not-content">
      <Seg label="Question" options={data.map((x, k) => ({ value: k, label: x.short }))} value={i} onChange={setI} />
      <p class="says">{data[i].q}</p>
      <div class="p2-voices">{data[i].answers.map((a) => <div key={a.model}><b>{a.model}</b><p>{a.t}</p></div>)}</div>
    </figure>
  );
}
