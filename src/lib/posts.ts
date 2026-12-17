import { getCollection } from 'astro:content';
import type { Locale } from '../i18n/utils';

export async function getPostsByLocale(locale: Locale, includeDrafts = false) {
  const posts = await getCollection('blog', ({ slug, data }) =>
    slug.startsWith(`${locale}/`) && (includeDrafts || !data.draft)
  );
  posts.sort((a, b) => a.data.order - b.data.order);
  // Lettered thumbnails share a path template across translations.
  return posts.map(post => ({
    ...post,
    data: {
      ...post.data,
      image: post.data.image?.replace('{lang}', locale),
      thumbnailVideo: post.data.thumbnailVideo?.replace('{lang}', locale),
    },
  }));
}

export function stripLocalePrefix(slug: string): string {
  return slug.replace(/^(en|ja)\//, '');
}
