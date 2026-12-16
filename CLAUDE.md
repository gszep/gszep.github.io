# grisha.log

Personal blog / lab notebook. Astro 5 static site with MDX, deployed to GitHub Pages.

## Deployment

Per Grisha on 16 December 2026, staging is no longer used. Changes go to `main` through a pull request. Never push directly to `main`, and do not push to `staging`.

1. Create a branch from the latest `origin/main`
2. Make changes, run `npm run build` to verify
3. Commit, push the branch and open a pull request into `main`
4. Check that the pull request contains only the intended changes, then merge it (deploys to gszep.com)

This replaces the older `staging` instructions elsewhere in this file, including the last line of Constraints. The `sync-staging` workflow, staging.gszep.com and its password gate still exist but are not part of the process.

## Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | Astro 5.x |
| Content | MDX |
| Styling | Tailwind CSS |
| Math | KaTeX |
| Media | MP4 video (not GIF) |
| Deploy | GitHub Pages via GitHub Actions |
| Domains | staging.gszep.com / gszep.com |

## Project Structure

```
src/
  content/blog/{en,ja}/    # MDX posts (matching filenames per locale)
  content/config.ts
  lib/posts.ts             # getPostsByLocale(), stripLocalePrefix()
  components/
    ui/                    # Layout components (.astro)
    interactive/           # WebGPU simulations
  layouts/
    Base.astro             # HTML shell, meta tags, hreflang, staging gate
    Page.astro             # Generic page wrapper with <main>
    Post.astro             # Blog post with JSON-LD, article meta tags
  pages/
    index.astro            # Language detection redirect (/ → /en/ or /ja/)
    en/{index,blog/}.astro # English pages
    ja/{index,blog/}.astro # Japanese pages
  styles/post.css
  data/{site,citations}.json
  i18n/{utils.ts,en.json,ja.json}
scripts/check-i18n.mjs
public/
  robots.txt
  images/
```

## Content Editing

| File | Controls |
|------|----------|
| `src/content/blog/en/*.mdx` | English blog posts |
| `src/content/blog/ja/*.mdx` | Japanese blog posts |
| `src/data/citations.json` | Publications |
| `src/data/site.json` | Site metadata (en/ja keys) |
| `src/i18n/{en,ja}.json` | UI strings |
| `src/pages/en/index.astro` | EN homepage |
| `src/pages/ja/index.astro` | JA homepage |

Assets go in `public/images/`, referenced as `/images/filename.ext`.

## Adding a Blog Post

Create matching files in `en/` and `ja/`:

```mdx
---
title: "Post Title"
date: 2026-02-20
description: "Short description"
image: "/images/thumbnail.mp4"
tags: ["tag1", "tag2"]
order: 1
---
```

Required fields: title, description, date. Optional: image, imagePosition, tags, order, draft.

## i18n Rules

Both locales are equal: EN at `/en/`, JA at `/ja/`. Root `/` detects browser language and redirects.

Astro config: `prefixDefaultLocale: true`, `redirectToDefaultLocale: false`.

URL helpers from `astro:i18n`:
- `getRelativeLocaleUrl(lang, path)` for internal links
- `getAbsoluteLocaleUrl(lang, path)` for canonical/alternate URLs

Custom utilities in `src/i18n/utils.ts`: `t()`, `getSite()`.

1. Every post must have a counterpart in the other locale
2. Shared fields identical across pairs: `date`, `image`, `imagePosition`, `order`, `draft`
3. Tags use English keys in both languages
4. Only `title`, `description`, and body content differ
5. Component imports: `../../../components/` (three levels up from page files)
6. `npm run build` validates i18n automatically

Page template pairs (differ only in `const lang`):
- `src/pages/en/index.astro` <-> `src/pages/ja/index.astro`
- `src/pages/en/blog/index.astro` <-> `src/pages/ja/blog/index.astro`
- `src/pages/en/blog/[...slug].astro` <-> `src/pages/ja/blog/[...slug].astro`

## Media

MP4 for animation, not GIF.
- Blog posts: `<video autoplay loop muted playsinline src="/images/file.mp4"></video>`
- Frontmatter: `image: "/images/thumbnail.mp4"` (ProjectCard auto-detects)

## Blog Post Layout

Distill.pub-inspired: white background, 700px text column, figures break to 900px, `github-light` syntax highlighting.

## SEO & LLM Navigability

- `robots.txt` in `public/` with sitemap reference
- `@astrojs/sitemap` generates `sitemap-index.xml`
- `Base.astro` outputs canonical URL, hreflang alternates, Open Graph, Twitter cards
- `Post.astro` adds `og:type=article`, `article:published_time`, `article:tag`, JSON-LD `BlogPosting`

## Staging Password Gate

staging.gszep.com has a client-side password gate (in `Base.astro`). Production and localhost unaffected.

## Development

```bash
npm run dev       # localhost:4321
npm run build     # Production build (validates i18n)
npm run preview   # Preview build
```

## Constraints

- Pin Astro 5.x, no Svelte
- No middleware, SSR, or view transitions
- `.astro` for layout only
- Read files before editing
- Build before committing
- Push to `staging`, never directly to `main`
