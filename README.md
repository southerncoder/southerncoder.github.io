# southerncoder.github.io, the GitHub Pages mirror of SouthernCoding.dev

A public GitHub Pages mirror of southerncoding.dev, a personal site about software engineering, AI agents and technical leadership. Built with Astro and Tailwind CSS. The canonical version lives on the domain; this copy is generated from it.

## What is in the mirror

This repository carries the public half of the site. The home page, the about and contact pages, the privacy policy, the writing index and every post marked `public` in the content source are here. Drafts, semi-private notes and anything that needs a login are filtered out before the build runs, so they never reach this repository.

| Path | What it is |
| --- | --- |
| `/` | Home page and featured writing |
| `/blog/` | The writing index, grouped by series and tag |
| `/blog/coding-ai-agents-in-typescript/` | The AI agents course, lesson by lesson |
| `/about/` | Background and profile links |
| `/contact/` | Contact form and direct addresses |
| `/privacy/` | Privacy policy and advertising disclosure |
| `/rss.xml` | Feed of new posts |
| `/sitemap.xml` | Every canonical URL on the domain |

Article addresses are kept here so that older links still resolve, and each one sends the reader to the live article on the domain. Every page carries a canonical link pointing at southerncoding.dev, so the two copies do not compete with each other in search results.

## How the mirror is built

The mirror is generated. Nothing in this repository is edited by hand, apart from this README and the license files.

```bash
pnpm install                                           # workspace dependencies
pnpm --dir southerncoding.dev run build:mirror         # collect public content into an allowlist
pnpm --dir southerncoding.dev run validate:mirror       # fail the build if a non-public item slips through
pnpm --dir southerncoding.dev run build:github-pages    # render the site for GitHub Pages
pnpm run deploy:github-pages                           # copy the build here, commit and push
```

`validate:mirror` is the step that matters. It compares every collected entry against the allowlist and fails the build when a post's visibility is anything other than `public`, so a private draft cannot reach this repository by accident.

## Visit the canonical site

Everything here is a copy. The current version, with the playable projects and the newest writing, is at [southerncoding.dev](https://southerncoding.dev).

## Author

Built by [SouthernCoder](https://github.com/southerncoder).

## License

The site's HTML, CSS, JavaScript, images and fonts in this repository are released under the [MIT License](LICENSE).

The written content, meaning the posts and the pages, is licensed under [Creative Commons Attribution 4.0](LICENSE-CONTENT.md). Attribute SouthernCoder and link to https://southerncoding.dev.

The fonts are third-party and keep their own licenses, published next to them in `fonts/`.
