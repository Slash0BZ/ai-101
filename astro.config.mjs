import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import preact from '@astrojs/preact';
import { sidebar, partStyles } from './src/course.mjs';
import { buildChinese } from './src/i18n/build.mjs';

const stale = buildChinese();
if (stale.length) console.warn(`These Chinese translations no longer match the English and are shown in English:\n${stale.join('\n')}`);

export default defineConfig({
  site: 'https://slash0bz.github.io',
  base: '/ai-101',
  integrations: [
    preact(),
    starlight({
      title: 'AI 101',
      description: 'How modern AI systems work, from a single token to agents, voice and robots.',
      locales: { root: { label: 'English', lang: 'en' }, zh: { label: '简体中文', lang: 'zh-CN' } },
      customCss: ['./src/styles/theme.css', './src/styles/figures.css', ...partStyles],
      components: { PageTitle: './src/components/PageTitle.astro' },
      social: [{ icon: 'github', label: 'GitHub', href: 'https://github.com/Slash0BZ/ai-101' }],
      sidebar,
    }),
  ],
});
