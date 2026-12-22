import { useState } from 'preact/hooks';

const COST = ['Little', 'A lot'];
const TEST = ['Yes', 'No'];
// [can a test tell, what a mistake costs]
const WAYS = [
  [
    { way: 'Background agent', task: 'Update a date library in 60 files. The tests cover all of them.', how: 'Hand it over and review the pull request. The goal is clear, the work is dull, and the tests decide whether it worked.' },
    { way: 'Plan first, small pieces', task: 'Move all payments to a new provider.', how: 'Agree on the plan, then let the agent do one piece at a time. Run the tests after each piece, and keep a way back.' },
  ],
  [
    { way: 'Vibe coding', task: 'A page that shows your friends’ birthdays as fireworks.', how: 'Describe, run, adjust. If it is wrong you will see it, and nobody gets hurt. Reading the code would cost more than the page is worth.' },
    { way: 'Plan first, read every line', task: 'Change who may open a student’s health record.', how: 'Stay close. The program can run perfectly and still show a record to the wrong person. Somebody who knows the rules has to read the whole change.' },
  ],
];

/** Two questions about a task decide how closely a person has to watch. */
export default function HowClose() {
  const [[row, col], setAt] = useState([1, 0]);
  const c = WAYS[row][col];
  return (
    <figure class="lab p7-fig not-content">
      <div class="p7-close" role="group" aria-label="Way of working, by the cost of a mistake and by whether tests can find it">
        <p class="top">What would a mistake cost?</p>
        {COST.map((t, i) => <b key={t} class={`c${i}`}>{t}</b>)}
        <p class="side">Can a test tell whether it is right?</p>
        {WAYS.map((ways, r) => <b key={r} class={`r${r}`}>{TEST[r]}</b>)}
        {WAYS.flatMap((ways, r) => ways.map((w, k) => <button type="button" key={w.way} class={`c${k} r${r}`} aria-pressed={r === row && k === col} onClick={() => setAt([r, k])}>{w.way}</button>))}
      </div>
      <div class="p7-why" aria-live="polite"><p><strong>For example:</strong> {c.task}</p><p>{c.how}</p></div>
    </figure>
  );
}
