import { existsSync, readdirSync } from 'node:fs';
import { partsZh, titlesZh } from './i18n/zh/course.mjs';

/** The whole course, in order. Numbers come from the position, so nothing else stores them. */
const outline = [
  ['Meet the model', 'What it does, and how it goes wrong', {
    'what-an-ai-engineer-does': 'What an AI engineer does',
    'one-token-at-a-time': 'One token at a time',
    'tokens-and-the-context-window': 'Tokens and the context window',
    'choosing-a-model': 'Choosing a model',
    'how-models-fail': 'How models fail',
  }],
  ['How models are built', 'From raw text to a reasoning model', {
    'embeddings': 'Embeddings',
    'attention-and-the-transformer': 'Attention and the transformer',
    'pretraining-and-scale': 'Pretraining and scale',
    'post-training': 'Post-training',
    'reasoning-models': 'Reasoning models',
    'model-designs-today': 'Model designs today',
  }],
  ['Images, video and voice', 'Models that see, draw, listen and speak', {
    'how-models-see': 'How models see',
    'making-images-video-and-music': 'Making images, video and music',
    'voice': 'Voice, from pipelines to full duplex',
  }],
  ['Steer the model', 'Prompts, tool calls, context and cost', {
    'prompt-engineering': 'Prompt engineering',
    'structured-output-and-tool-calls': 'Structured output and tool calls',
    'context-engineering': 'Context engineering',
    'cost-latency-and-caching': 'Cost, latency and caching',
  }],
  ['Know whether it works', 'Tests, graders and benchmarks', {
    'from-failures-to-a-test-set': 'From failures to a test set',
    'graders': 'Graders',
    'can-you-trust-the-score': 'Can you trust the score?',
  }],
  ['Give it knowledge', 'Search, RAG and memory', {
    'search-and-vector-databases': 'Search and vector databases',
    'rag-end-to-end': 'RAG end to end',
    'agentic-search-sql-and-graphs': 'Agentic search, SQL and graphs',
    'memory': 'Memory',
  }],
  ['Agents', 'Models that act, and how to keep them safe', {
    'the-agent-loop': 'The agent loop',
    'tools-mcp-and-skills': 'Tools, MCP and skills',
    'the-harness': 'The harness',
    'prompt-injection-and-agent-security': 'Prompt injection and agent security',
    'many-agents-long-jobs': 'Many agents, long jobs',
    'computer-use': 'Computer use, from screenshots to live control',
    'always-on-agents': 'Always-on agents',
    'evaluating-agents': 'Evaluating agents',
    'directing-coding-agents': 'Directing coding agents',
    'reviewing-agent-work': 'Reviewing agent work',
  }],
  ['Train and serve', 'Changing a model and running it', {
    'fine-tuning-and-distillation': 'Fine-tuning and distillation',
    'reinforcement-learning-for-a-task': 'Reinforcement learning for a task',
    'inside-inference': 'Inside inference',
    'hosting': 'Hosting: cloud, your own GPUs or the device',
  }],
  ['Ship and protect', 'A real product with real users', {
    'architecture-of-an-ai-product': 'Architecture of an AI product',
    'interfaces-for-ai': 'Interfaces for AI',
    'monitoring-and-feedback': 'Monitoring and feedback',
    'privacy-copyright-and-the-law': 'Privacy, copyright and the law',
  }],
  ['The frontier', 'Where the field is going', {
    'world-models': 'World models',
    'robots-and-physical-ai': 'Robots and physical AI',
    'continual-learning': 'Continual learning',
    'ai-for-science-and-research': 'AI for science and research',
    'alignment-and-interpretability': 'Alignment and interpretability',
    'how-capable-how-safe-who-gets-access': 'How capable, how safe, who gets access',
    'put-it-all-together': 'Put it all together',
  }],
];

const dir = 'src/content/docs/lessons';
let n = 0;

/** A lesson is live as soon as its MDX file exists. */
export const parts = outline.map(([name, about, lessons], i) => ({
  number: i + 1, name, about, nameZh: partsZh[i][0], aboutZh: partsZh[i][1],
  lessons: Object.entries(lessons).map(([slug, title]) => ({ slug, title, titleZh: titlesZh[slug] ?? title, number: ++n, part: i + 1, live: existsSync(`${dir}/${slug}.mdx`) })),
}));

export const lessonBySlug = Object.fromEntries(parts.flatMap((p) => p.lessons).map((l) => [l.slug, l]));

const unknown = readdirSync(dir).map((f) => f.replace(/\.mdx$/, '')).filter((slug) => !lessonBySlug[slug]);
if (unknown.length) throw new Error(`Not in src/course.mjs: ${unknown.join(', ')}. A lesson's file name must be its slug there.`);

export const sidebar = [
  { label: 'Course map', translations: { 'zh-CN': '课程地图' }, link: '/' },
  ...parts.map((p) => ({
    label: `Part ${p.number}: ${p.name}`, translations: { 'zh-CN': `${p.number}. ${p.nameZh}` },
    items: p.lessons.filter((l) => l.live).map((l) => ({ label: `${l.number}. ${l.title}`, translations: { 'zh-CN': `${l.number}. ${l.titleZh}` }, slug: `lessons/${l.slug}` })),
  })).filter((g) => g.items.length),
];

/** Loads part1.css, part2.css and so on, in order. */
export const partStyles = readdirSync('src/styles').filter((f) => /^part\d+\.css$/.test(f))
  .sort((a, b) => parseInt(a.slice(4)) - parseInt(b.slice(4))).map((f) => `./src/styles/${f}`);
