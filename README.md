# Zheng Jie Leow — Personal Portfolio

Personal engineering portfolio built with **Astro 7**, **Tailwind CSS v4**, and **Astro Content Collections**, deployed statically on **Cloudflare Pages** at https://saffronrust.pages.dev/.

## Features

- **Red & black default aesthetic** (`#050506` background, zinc surfaces/borders, `#ef4444` accent) with 5 theme presets (`red`, `crt`, `ado`, `zzz`, `prx`) synced globally across pages, browser `theme-color`, and SVG favicon
- **Split-screen desktop layout** with sticky sidebar, scroll-spy spring indicator, mobile quick-jump pill bar, cursor spotlight, scroll progress hairline (`animation-timeline: scroll()`), and View Transition title morphing
- **Lazy-loaded interactive BIOS / CLI Terminal** (`Ctrl+K`, `/`, or `` Ctrl+` ``) split into modular TypeScript files under `src/scripts/terminal/` (loaded on first open and cached across navigations; `wafer.ts` loaded on demand):
  - Fast BIOS POST boot, quick-command chips, `Tab` autocomplete, persistent command history (`localStorage`), drag/resize/maximize, and mobile `visualViewport` height clamping
  - Full website content accessible via CLI: `experience`, `education`, `contact`, `blog` (with reading time), `cat` (full project write-ups), `ls`/`tree`/`cd`/`open`, `resume`, `neofetch` (crisp inline SVG AMD logo)
  - Interactive `wafer` die yield map (11×11 grid with edge-ring highlight and toggleable die bins)
  - **20 core achievements + 1 hidden bonus** (`Lost in Memory` on the BIOS `404` page), tiered CSS unlock FX (`milestone`, `grand`, upgraded `platinum` fireworks), optional Web Audio chiptune sounds (`sound on|off|test`), and live `🏆 X/20` toggle badge
- **Project Archive (`/projects`)** with client-side category filter chips and live search
- **Project detail pages (`/projects/[slug]`)** with sticky desktop Table of Contents (collapsible on mobile), highlights, and companion blog links
- **Blog integration** pulling latest posts and estimated reading times from `saffronrust.blog/rss/` at build time (with fallback list and daily GitHub Actions rebuild workflow)
- **SEO, security & print ready**: `JSON-LD` `Person` schema, `public/robots.txt`, `public/_headers` (security headers & immutable caching), `sitemap-index.xml`, `1200×630` OpenGraph image, redacted `public/resume.pdf`, themed BIOS `404` page, optional cookieless Cloudflare Web Analytics beacon, and `@media print` rules

## Project Structure

```text
.github/
└── workflows/
    └── daily-rebuild.yml       # Optional daily Cloudflare Pages deploy hook trigger
public/
├── _headers                    # Cloudflare Pages security & cache headers
├── favicon.svg
├── og-image.png
├── resume.pdf
└── robots.txt
src/
├── components/
│   ├── BackLink.astro
│   ├── ExperienceSection.astro # Work experience + Education & Edinburgh exchange
│   ├── ProjectCard.astro
│   ├── TerminalWidget.astro    # Markup + lightweight lazy-loading bootstrapper
│   └── WritingSection.astro    # Recent posts from saffronrust.blog/rss/
├── content/
│   └── projects/               # Markdown/MDX project entries
├── content.config.ts           # Content Layer API collection schema
├── data/
│   ├── blog.ts                 # Build-time RSS fetcher + reading-time estimator
│   └── site.ts                 # Profile, experience, education & contact links
├── layouts/
│   └── BaseLayout.astro        # Meta, JSON-LD, View Transitions, spotlight & analytics
├── pages/
│   ├── projects/
│   │   ├── [slug].astro        # Detail page + sticky Table of Contents
│   │   └── index.astro         # Filterable & searchable project archive
│   ├── 404.astro               # Themed BIOS "Sector Not Found" page
│   ├── contact.astro
│   └── index.astro
├── scripts/
│   └── terminal/               # Lazy-loaded terminal TypeScript modules
│       ├── achievements.ts     # Achievements, sound controller & unlock FX
│       ├── commands.ts         # CLI commands, easter eggs, autocomplete & SVG logo
│       ├── engine.ts           # Terminal runtime, history, window controls & mobile clamp
│       ├── themes.ts           # Theme presets & localStorage persistence
│       ├── types.ts            # Shared interfaces
│       └── wafer.ts            # On-demand interactive wafer yield map
└── styles/
    └── global.css              # Themes, animations, print & focus styles
```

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
- **Optional environment variables / secrets**:
  - `PUBLIC_CF_WEB_ANALYTICS_TOKEN` (Cloudflare Pages env var) — enables the cookieless Web Analytics beacon
  - `CLOUDFLARE_DEPLOY_HOOK_URL` (GitHub Actions secret) — enables the daily scheduled rebuild in `.github/workflows/daily-rebuild.yml` to refresh blog posts automatically
