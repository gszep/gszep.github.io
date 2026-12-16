import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import tailwind from '@astrojs/tailwind';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';

export default defineConfig({
  site: 'https://gszep.com',
  output: 'static',
  redirects: {
    '/en/blog/do-you-have-a-secret-language': '/en/blog/do-you-have-an-inside-language/',
    '/ja/blog/do-you-have-a-secret-language': '/ja/blog/do-you-have-an-inside-language/',
  },
  i18n: {
    defaultLocale: 'en',
    locales: ['en', 'ja'],
    routing: {
      prefixDefaultLocale: true,
      redirectToDefaultLocale: false,
    },
  },
  markdown: {
    remarkPlugins: [remarkMath],
    rehypePlugins: [rehypeKatex],
    shikiConfig: {
      themes: {
        light: 'github-light',
        dark: 'github-dark',
      },
    },
  },
  integrations: [
    mdx({
      remarkPlugins: [remarkMath],
      rehypePlugins: [rehypeKatex],
    }),
    tailwind(),
    react(),
    sitemap({
      // Keep the unlisted family app out of the sitemap (it's noindex).
      filter: (page) => !page.includes('/piri-piri-wingdings'),
    }),
  ],
});
