# Zheng Jie Leow — Personal Portfolio

Personal engineering portfolio built with **Astro 7**, **Tailwind CSS v4**, and **Astro Content Collections**, deployed statically on **Cloudflare Pages** at https://saffronrust.pages.dev/.

## Features

- **OpenAI-inspired hybrid dark card UI** across every route (`/`, `/projects`, `/projects/[slug]`, `/contact`, and `/404`) with theme-reactive mesh banners, official organization/university SVG logos (`AMD`, `NTU`, `The University of Edinburgh`), and 5 global theme presets (`red`, `gold`, `ado`, `zzz`, `prx`) synced across pages, browser `theme-color`, and SVG favicon
- **Split-screen desktop homepage** (`36% / 62%`) with sticky sidebar, GitHub/LinkedIn pill links, scroll-spy spring indicator, mobile quick-jump pill bar, cursor spotlight, asymmetric top-3 project spotlight (`1` full-width hero + `2` side-by-side), top-3 square-thumbnail writing grid, and View Transition title morphing
- **Shared theme-reactive project artwork** (`src/components/ProjectArtwork.astro` + `src/data/projectVisuals.ts`) with optional frontmatter `icon` overrides and deterministic fallbacks for future projects and blog posts
- **Filterable & searchable Project Archive (`/projects`)** featuring a **`Grid | Table` toggle**, year grouping (`2026`, `2025`, `2024`), sticky pill filter/search bar, empty-state card, and **build-time GitHub repo auto-discovery** (`src/data/github.ts`) alongside 9 curated Markdown/MDX write-ups
- **Project detail pages (`/projects/[slug]`)** with hero banner card, highlights card, sticky desktop Table of Contents (collapsible on mobile), companion blog callout, structured **Related Projects** strip (`related:` frontmatter), and Prev/Next cards
- **Lazy-loaded interactive BIOS / CLI Terminal** (`Ctrl+K`, `/`, or `` Ctrl+` ``) split into modular TypeScript files under `src/scripts/terminal/`:
  - Fast BIOS POST boot, quick-command chips, `Tab` autocomplete, persistent command history, drag/resize/maximize, and mobile `visualViewport` height clamping
  - Full website content accessible via CLI: `experience`, `education`, `contact`, `blog`, `cat` (full project write-ups), `ls`/`tree`/`cd`/`open` (synced with GitHub repos), `resume`, `neofetch`, and interactive `wafer` die yield map
  - **20 core achievements + 1 hidden bonus** (`Lost in Memory` on `/404`), tiered CSS unlock FX (`milestone`, `grand`, `platinum`), optional Web Audio chiptune sounds, and live `🏆 X/20` toggle badge
- **Build-time blog integration** pulling latest posts and estimated reading times from `saffronrust.blog/rss/` (with fallback list and daily GitHub Actions rebuild workflow)
- **SEO, security & print ready**: `JSON-LD` `Person` schema, `public/robots.txt`, `public/_headers`, `sitemap-index.xml`, `1200×630` OpenGraph image, redacted `public/resume.pdf`, themed BIOS `404` page, optional cookieless Cloudflare Web Analytics beacon, and `@media print` rules

## Project Structure

```text
.github/
└── workflows/
    └── daily-rebuild.yml       # Daily Cloudflare Pages deploy hook trigger (blog + GitHub repos)
public/
├── _headers                    # Cloudflare Pages security & cache headers
├── favicon.svg
├── logos/                      # Official transparent SVG logos (amd, ntu, edinburgh)
├── og-image.png
├── resume.pdf
└── robots.txt
src/
├── components/
│   ├── ExperienceSection.astro # Experience & Education banner cards with official logos
│   ├── ProjectArtwork.astro    # Shared theme-reactive SVG project artwork
│   ├── ProjectCard.astro       # Homepage spotlight & side-by-side project cards
│   ├── TerminalWidget.astro    # Markup + lightweight lazy-loading bootstrapper
│   └── WritingSection.astro    # Top 3 posts from saffronrust.blog/rss/
├── content/
│   └── projects/               # 9 Markdown/MDX project write-ups
├── content.config.ts           # Content Layer API collection schema
├── data/
│   ├── blog.ts                 # Build-time RSS fetcher + reading-time estimator
│   ├── github.ts               # Build-time public GitHub repo discovery
│   ├── projectVisuals.ts       # Shared slug/category → art, icon & badge mapping
│   └── site.ts                 # Profile, experience, education & contact links
├── layouts/
│   └── BaseLayout.astro        # Meta, JSON-LD, View Transitions, spotlight & analytics
├── pages/
│   ├── projects/
│   │   ├── [slug].astro        # Detail page + Related Projects + sticky TOC
│   │   └── index.astro         # Year-grouped Grid/Table archive with search & filters
│   ├── 404.astro               # Themed OpenAI-card BIOS "Sector Not Found" page
│   ├── contact.astro           # GitHub & LinkedIn banner cards
│   └── index.astro
├── scripts/
│   └── terminal/               # Lazy-loaded terminal TypeScript modules
└── styles/
    └── global.css              # Themes, card/banner meshes, animations & print styles
```

## Lighthouse Audit

Audited all **13 static routes** on the live Cloudflare Pages deployment (`https://saffronrust.pages.dev`) via Lighthouse CLI (**18 runs**: all 13 pages on mobile + all 5 layout templates on desktop, **2026-12-26**):

| Scope | Performance | Accessibility | Best Practices | SEO | LCP | CLS |
| --- | :---: | :---: | :---: | :---: | :---: | :---: |
| `/` (Mobile) | **100** | **100** | **100** | **100** | `1.2 s` | `0` |
| `/` (Desktop) | **100** | **100** | **100** | **100** | `0.4 s` | `0.005` |
| `/projects/`, `/contact/`, `/projects/[slug]/` (Mobile) | **100** | **100** | **100** | **100** | `1.0 s` | `0` |
| `/projects/`, `/contact/`, `/projects/2x2-systolic-array/` (Desktop) | **100** | **100** | **100** | **100** | `0.3 s` | `0` |
| `/404.html` (Mobile / Desktop) | **100** | **100** | **100** | **100** | `1.2 s` / `0.4 s` | `0.001` / `0` |

- **WCAG 2.2 AA highlights:** Text contrast `≥ 4.5:1` verified programmatically across all 5 themes (`red`, `gold`, `ado`, `zzz`, `prx`), `24×24px` touch targets on theme switcher dots, explicit SVG logo dimensions, and matched accessible button names (`label-content-name-mismatch` resolved on `#terminal-widget-toggle` and sidebar trigger).
- **Security & caching (`public/_headers`):** Strict `Content-Security-Policy`, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, immutable caching for `/_astro/*`, and 7-day `Cache-Control` for `/logos/*`, `/favicon.svg`, and `/apple-touch-icon.png`.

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
  - `GITHUB_TOKEN` (optional Cloudflare Pages build env var) — raises GitHub API rate limit during build-time repo discovery
  - `CLOUDFLARE_DEPLOY_HOOK_URL` (GitHub Actions secret) — enables daily scheduled rebuilds in `.github/workflows/daily-rebuild.yml`
