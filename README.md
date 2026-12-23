# AI-First Personal Website

A personal blog / lab notebook managed entirely by AI agents. Astro 5 static site with MDX content, deployed to GitHub Pages.

Live at [gszep.com](https://gszep.com).

## Deployment

1. Create a branch from the latest `origin/main`.
2. Make the changes and run `npm run build` before committing.
3. Commit, push the branch and open a pull request into `main`.
4. Check that the diff contains only the intended changes, then merge. The [Pages workflow](.github/workflows/deploy.yml) builds and deploys the site. Verify the result on [gszep.com](https://gszep.com).

Never push directly to `main` or push to `staging`. Staging is retired.

## Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | Astro 5.x |
| Content | MDX |
| Styling | Tailwind CSS |
| Math | KaTeX |
| Media | MP4 video (not GIF) |
| Deploy | GitHub Pages via GitHub Actions |

## Development

```bash
npm install               # Install dependencies
npm run dev               # Dev server at localhost:4321
npm run build             # Production build
```

AI agent instructions live in `CLAUDE.md`.

## License

Content and code in this repository are under the project license. See [LICENSE](LICENSE) for details.
