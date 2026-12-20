# Zheng Jie Leow — Personal Portfolio

Static engineering portfolio built with **Astro 7**, **Tailwind CSS v4**, and **Astro Content Collections**, configured for static deployment on **Cloudflare Pages**.

## Features

- Dark-mode red & black aesthetic (`#050506` obsidian black, neutral zinc borders/text, `#ef4444` crimson accent)
- Split-screen desktop layout with sticky sidebar, scroll-spy section indicators, cursor spotlight, and focus-dimming cards
- Globally accessible interactive **BIOS / CLI Terminal** widget (`#terminal-widget-panel` / `#terminal-widget-toggle`, shortcuts `` Ctrl+K ``, `/`, `` Ctrl+` ``) with fast BIOS POST boot, quick-command chips, `Tab` autocomplete, command history, interactive `wafer` die yield map, `blog`/`cd`/`open`/`resume` commands, site-wide theme sync (`theme <name> --global`), and dynamic Astro Content Collection + RSS integration
- Downloadable résumé PDF (`public/resume.pdf`) and `1200×630` OpenGraph card (`public/og-image.png`)
- Static HTML/CSS output with zero external `.js` bundles emitted
- Type-safe **Projects** Content Collection supporting Markdown (`.md`) and MDX (`.mdx`) detail pages
- Cloudflare Pages config included (`.node-version`, `wrangler.jsonc`, `public/_headers`, `public/robots.txt`, sitemap)

## Project Structure

```text
src/
├── components/
│   ├── BackLink.astro
│   ├── ExperienceSection.astro # Work experience + Education & Edinburgh exchange subsection
│   ├── ProjectCard.astro
│   ├── TerminalWidget.astro    # Global floating terminal widget (#terminal-widget-slot)
│   └── WritingSection.astro    # Recent blog posts fetched from saffronrust.blog/rss/ (with fallback)
├── content/
│   └── projects/               # Markdown/MDX project entries
├── content.config.ts           # Content Layer API collection schema
├── data/
│   └── site.ts                 # Profile, education, and contact links
├── layouts/
│   └── BaseLayout.astro
├── pages/
│   ├── projects/
│   │   ├── [slug].astro
│   │   └── index.astro
│   ├── 404.astro
│   ├── contact.astro
│   └── index.astro
└── styles/
    └── global.css
```

## Customization

- **Contact links**: Update GitHub and LinkedIn links in `src/data/site.ts`.
- **Interactive terminal widget**: Attach or replace the shell contents inside `#terminal-widget-slot` in `src/components/TerminalWidget.astro`.
- **Projects**: Add or edit `.md` / `.mdx` files under `src/content/projects/`.

## Local Development

Requires Node.js `>=22.23.4` (pinned to Node `24` via `.node-version`).

```bash
npm install
npm run dev
npm run build
npm run preview
```

## Cloudflare Pages Deployment

- **Framework preset**: `Astro`
- **Build command**: `npm run build`
- **Build output directory**: `dist`
- **Node version**: `24` (auto-detected from `.node-version`)
- Update `site` in `astro.config.mjs` and the `Sitemap:` URL in `public/robots.txt` once your custom domain or Pages subdomain is finalized.
