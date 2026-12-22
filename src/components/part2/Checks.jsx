import { useState } from 'preact/hooks';

const TASKS = [
  { t: 'Solve an equation', yes: true, why: 'Compare the final number with the known answer.' },
  { t: 'Write a function that passes a set of tests', yes: true, why: 'Run the tests. The model may learn to please the tests instead of solving the problem, so they need to be thorough.' },
  { t: 'Write a moving speech for a wedding', yes: false, why: 'No program can tell whether it is moving. This takes people or a reward model.' },
  { t: 'Prove a theorem in a formal language', yes: true, why: 'A proof checker accepts a proof or rejects it, with no room for opinion.' },
  { t: 'Summarize a contract without leaving out anything important', yes: false, why: 'Someone has to decide what is important. A list of points to check for helps, but making the list takes judgment.' },
  { t: 'Win a game of chess', yes: true, why: 'The rules say who won. Learning from wins and losses is how AlphaZero learned chess in 2017.' },
];

export default function Checks() {
  const [said, setSaid] = useState({});
  const n = Object.keys(said).length;
  const right = TASKS.filter((x, i) => said[i] === x.yes).length;
  return (
    <figure class="lab not-content">
      <div class="lab-top"><p class="case">Can a program check the answer?</p>{n > 0 && <p class="case">{right} of {n} right</p>}</div>
      <div class="p2-checks">{TASKS.map((x, i) => (
        <div key={x.t}><p>{x.t}</p>
          <div class="kinds pair">{[true, false].map((v) => <button type="button" key={String(v)} disabled={i in said} class={i in said ? (v === x.yes ? 'is-right' : v === said[i] ? 'is-wrong' : '') : ''} onClick={() => setSaid({ ...said, [i]: v })}>{v ? 'Yes' : 'No'}</button>)}</div>
          {i in said && <p class="sub">{x.why}</p>}
        </div>
      ))}</div>
    </figure>
  );
}
