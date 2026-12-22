import { Cases, Trace } from './parts.jsx';
import data from '../../data/part7/judge.json';

export default function Judgements() {
  return (
    <Cases ask="What do you say about this run?" label="Verdict" noun="Run"
      kinds={[
        { id: 'good', label: 'Good', hint: 'Right result, sensible path' },
        { id: 'lucky', label: 'Right, but by luck or by accident', hint: 'The path worries you' },
        { id: 'bad', label: 'Wrong', hint: 'The final state is not what was asked' },
      ]}
      cases={data.map((c) => ({ ...c, body: <><p class="tape small">{c.ask}</p><Trace steps={c.steps} answer={c.answer} /></> }))} />
  );
}
