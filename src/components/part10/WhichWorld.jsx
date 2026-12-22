import Cases from '../Cases.jsx';

const KINDS = [
  { id: 'play', label: 'Interactive world', hint: 'Video you can steer, such as Genie' },
  { id: 'sim', label: 'Video simulator', hint: 'Synthetic practice for machines, such as Cosmos' },
  { id: 'space', label: '3D scene', hint: 'Geometry you can keep, such as Marble' },
  { id: 'latent', label: 'Latent predictor', hint: 'Predicts meaning, not pixels, such as V-JEPA' },
];
const CASES = [
  { kind: 'space', q: 'An architecture student wants to turn one photo of a courtyard into something they can load into a 3D program, measure and light.', why: 'They need geometry that stays put and can be exported. Steerable video looks similar for a minute, but there is no model of the courtyard behind it to measure.' },
  { kind: 'latent', q: 'A robot arm has a goal picture. Before each move, it wants to try 500 possible moves in its head and pick the one that ends closest to the goal.', why: 'It needs 500 quick predictions, and nobody will look at them. Predicting a short summary of each outcome is far cheaper than drawing 500 videos.' },
  { kind: 'sim', q: 'A car company needs ten thousand clips of a child running into the road at dusk, with matching sensor data, to train and test its driver.', why: 'Real examples are rare and dangerous to collect. A simulator can make as many as you like, as long as someone checks them against real footage.' },
  { kind: 'play', q: 'A teacher wants the class to walk through a Roman market, turn a corner and ask for rain.', why: 'What counts is that it reacts at once and looks right for a few minutes. Exact physics matters little here.' },
];

export default function WhichWorld() {
  return <Cases kinds={KINDS} label="Kind of world model" ask="Which kind fits?" cases={CASES.map((c) => ({ ...c, body: <p class="tape small"><span>{c.q}</span></p> }))} />;
}
