import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import preact from '@astrojs/preact';
import { sidebar, partStyles } from './src/course.mjs';

export default defineConfig({
  site: 'https://slash0bz.github.io',
  base: '/ai-101',
  integrations: [
    preact(),
    starlight({
      title: 'AI 101',
      description: 'How modern AI systems work, from a single token to agents, voice and robots.',
      customCss: ['./src/styles/theme.css', './src/styles/figures.css', ...partStyles],
      components: { PageTitle: './src/components/PageTitle.astro' },
      social: [{ icon: 'github', label: 'GitHub', href: 'https://github.com/Slash0BZ/ai-101' }],
      sidebar,
    }),
  ],
});
