import { useState } from 'preact/hooks';
import data from '../../data/part3/sounds.json';
import { useClip, PlayButton } from './sound.jsx';

const CASES = [
  { id: 'mm', t: 'The caller says “Mm-hmm.”', go: 'keep', why: 'This is a backchannel. It means “I am listening, go on”.' },
  { id: 'wait', t: 'The caller says “Wait, sorry, I meant chemistry, not biology.”', go: 'stop', why: 'This is a barge-in. The rest of the answer is about the wrong course, so finishing the sentence wastes time.' },
  { id: 'side', t: 'The caller says “Sam, can you close the door please?”', go: 'keep', why: 'The words are clear, but they are not meant for the assistant. People move away from the phone or lower their voice, and a good system uses both the words and the sound.' },
  { id: 'cough', t: 'The caller coughs.', go: 'keep', why: 'Loud, but not speech. A detector that measures only loudness would stop here.' },
];

function Case({ c }) {
  const [pick, setPick] = useState(null);
  const clip = useClip(`snd-${c.id}.mp3`);
  const v = data[c.id];
  return (
    <li>
      <div class="p3-case"><PlayButton clip={clip} label="Listen" /><p>{c.t}</p></div>
      <div class="kinds pair" role="group" aria-label={c.t}>
        {[['keep', 'Keep talking'], ['stop', 'Stop and listen']].map(([id, l]) => <button type="button" key={id} disabled={!!pick} class={pick ? (id === c.go ? 'is-right' : id === pick ? 'is-wrong' : '') : ''} onClick={() => setPick(id)}>{l}</button>)}
      </div>
      {pick && <p class="sub" aria-live="polite">{c.why} <strong>{v.at === null ? 'The speech detector ignored it.' : `The speech detector fired after ${v.at.toFixed(2)} seconds${c.go === 'keep' ? ', so a simple system would have stopped talking' : ''}.`}</strong></p>}
    </li>
  );
}

export default function Sounds() {
  const long = useClip('snd-long.mp3');
  return (
    <figure class="lab not-content">
      <div class="lab-foot"><PlayButton clip={long} label="Hear the assistant" /><p>It is in the middle of this sentence: “You can drop Biology until Friday. After that, you would still owe the lab fee.” Four sounds reach its microphone. What should it do?</p></div>
      <ul class="jobs">{CASES.map((c) => <Case key={c.id} c={c} />)}</ul>
    </figure>
  );
}
