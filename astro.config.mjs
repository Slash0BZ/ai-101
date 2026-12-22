import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import preact from '@astrojs/preact';

export default defineConfig({
  site: 'https://slash0bz.github.io',
  base: '/ai-101',
  integrations: [
    preact(),
    starlight({
      title: 'AI 101',
      description: 'Learn to judge AI systems: what is right, what is wrong, and what to do next.',
      customCss: ['./src/styles/theme.css', './src/styles/figures.css'],
      components: { PageTitle: './src/components/PageTitle.astro' },
      social: [{ icon: 'github', label: 'GitHub', href: 'https://github.com/Slash0BZ/ai-101' }],
      sidebar: [
        { label: 'Course map', link: '/' },
        { label: 'Part 1: Meet the model', items: [{ label: '2. One token at a time', slug: 'lessons/one-token-at-a-time' }] },
        { label: 'Part 5: Give it knowledge', items: [{ label: '22. RAG end to end', slug: 'lessons/rag-end-to-end' }] },
      ],
    }),
  ],
});
