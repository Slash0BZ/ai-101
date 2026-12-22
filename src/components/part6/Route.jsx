import Cases from '../Cases.jsx';

const KINDS = [
  { id: 'search', label: 'One search', hint: 'The answer sits in one passage' },
  { id: 'loop', label: 'Search in a loop', hint: 'One result decides what to look for next' },
  { id: 'sql', label: 'Text to SQL', hint: 'Count, add up or compare records' },
  { id: 'graph', label: 'A knowledge graph', hint: 'Follow links between known things' },
  { id: 'whole', label: 'Read everything first', hint: 'The question is about the whole pile' },
  { id: 'web', label: 'Web search', hint: 'It is not in your data, or changes daily' },
];
const CASES = [
  { q: 'How many students dropped a course in the first week, by department?', kind: 'sql', why: 'It is a count over records. Passages about dropping courses would not contain the number, and a model reading rows would lose count.' },
  { q: 'What does the housing contract say about subletting?', kind: 'search', why: 'One clause in one document answers it. Anything more would be slower and no better.' },
  { q: 'What themes come up in this year’s 3,000 exit interviews?', kind: 'whole', why: 'No single interview holds the answer, and the top five would be a tiny sample. Sort or summarize all of them in advance.' },
  { q: 'Our login fails only for guest accounts. Which part of the code causes it?', kind: 'loop', why: 'Each file you read tells you where to look next. This is what coding agents do.' },
  { q: 'If the chemistry building closes, which degree programs lose a required course?', kind: 'graph', why: 'It goes from a building to rooms, courses and programs. If those links already sit in database tables, a SQL join does the same job.' },
  { q: 'Is the train to the airport running right now?', kind: 'web', why: 'No document of yours knows this. It needs a live source.' },
];

export default function Route() {
  return <Cases kinds={KINDS} label="Way to find it" ask="Which would you reach for first?" cases={CASES.map((c) => ({ ...c, body: <p class="tape small">{c.q}</p> }))} />;
}
