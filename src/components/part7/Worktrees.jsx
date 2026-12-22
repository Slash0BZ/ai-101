import { useState } from 'preact/hooks';
import { Seg } from '../ui.jsx';

const SHARED = [
  ['Agent A starts to rename a function in enroll.py.', 'enroll.py, half renamed', 'waiting', ''],
  ['Agent B opens the same file to add a waiting list.', 'enroll.py, half renamed', 'enroll.py, half renamed', ''],
  ['Agent B runs the tests. They fail, because A is not finished.', 'enroll.py, half renamed', 'tests fail', 'B sees errors that it did not cause.'],
  ['Agent B “fixes” the failure by undoing the rename.', 'rename undone', 'tests pass', 'B is happy. A’s work is gone.'],
  ['Agent A runs its tests and starts over.', 'back to the start', 'done', 'Two agents, and slower than one.'],
];
const SPLIT = [
  ['Each agent gets its own copy of the folder, on its own branch.', 'copy A, clean', 'copy B, clean', ''],
  ['Agent A renames the function. Agent B adds the waiting list.', 'half renamed', 'half built', 'Neither sees the other’s unfinished work.'],
  ['Each runs the tests in its own copy.', 'tests pass', 'tests pass', ''],
  ['A is merged first.', 'merged', 'tests pass', ''],
  ['B is brought up to date, tested again, and merged.', 'merged', 'merged', 'One clash over the new name shows up here, where it can be seen and fixed.'],
];

export default function Worktrees() {
  const [way, setWay] = useState('shared');
  const [n, setN] = useState(0);
  const steps = way === 'shared' ? SHARED : SPLIT;
  const [text, a, b, note] = steps[n];
  return (
    <figure class="lab p7-fig not-content">
      <Seg label="Folders" value={way} onChange={(v) => { setWay(v); setN(0); }} options={[{ value: 'shared', label: 'One shared folder' }, { value: 'split', label: 'One worktree each' }]} />
      <div class={`p7-work ${way}`}><div><b>Agent A</b><p>{a}</p></div><div><b>Agent B</b><p>{b}</p></div></div>
      <div aria-live="polite"><p class="case">{n + 1}. {text}</p>{note && <p class="sub">{note}</p>}</div>
      <div class="lab-foot"><button type="button" class="go" onClick={() => setN((n + 1) % steps.length)}>{n === steps.length - 1 ? 'Start again' : 'Next step'}</button></div>
    </figure>
  );
}
