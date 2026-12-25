/**
 * Build-time generator for bespoke 1200×630 OpenGraph PNG cards per project
 * (`/og/<slug>.png`). Renders a dark red/obsidian SVG card matching the site's
 * OpenAI hybrid aesthetic and rasterizes it with `sharp` (zero extra deps).
 */
import type { APIRoute, GetStaticPaths } from 'astro';
import { getCollection } from 'astro:content';
import sharp from 'sharp';
import { getProjectVisual, type ProjectIcon } from '../../data/projectVisuals';

const escapeXml = (str: string): string =>
  str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

const wrapLines = (text: string, maxChars: number, maxLines: number): string[] => {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= maxChars) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length === maxLines - 1) break;
    }
  }
  const usedWords = lines.join(' ').split(/\s+/).filter(Boolean).length;
  const remaining = words.slice(usedWords).join(' ');
  if (remaining) {
    const last = remaining.length > maxChars ? `${remaining.slice(0, maxChars - 1).trimEnd()}…` : remaining;
    lines.push(last);
  } else if (current && lines.length < maxLines) {
    lines.push(current);
  }
  return lines.slice(0, maxLines);
};

const iconGraphic = (icon: ProjectIcon): string => {
  const accent = '#ef4444';
  const soft = '#fca5a5';
  switch (icon) {
    case 'silicon':
    case 'chip':
      return `<rect x="28" y="28" width="104" height="104" rx="16" fill="rgba(5,5,6,0.65)" stroke="${accent}" stroke-width="3.5"/>
        <rect x="48" y="48" width="28" height="28" rx="4" stroke="${soft}" stroke-width="2" fill="rgba(255,255,255,0.04)"/>
        <rect x="84" y="48" width="28" height="28" rx="4" stroke="rgba(255,255,255,0.4)" stroke-width="2" fill="rgba(255,255,255,0.04)"/>
        <rect x="48" y="84" width="28" height="28" rx="4" stroke="rgba(255,255,255,0.4)" stroke-width="2" fill="rgba(255,255,255,0.04)"/>
        <rect x="84" y="84" width="28" height="28" rx="4" stroke="${soft}" stroke-width="2" fill="rgba(255,255,255,0.04)"/>
        <line x1="56" y1="8" x2="56" y2="28" stroke="${accent}" stroke-width="3" stroke-linecap="round"/>
        <line x1="80" y1="8" x2="80" y2="28" stroke="${accent}" stroke-width="3" stroke-linecap="round"/>
        <line x1="104" y1="8" x2="104" y2="28" stroke="${accent}" stroke-width="3" stroke-linecap="round"/>
        <line x1="56" y1="132" x2="56" y2="152" stroke="${accent}" stroke-width="3" stroke-linecap="round"/>
        <line x1="80" y1="132" x2="80" y2="152" stroke="${accent}" stroke-width="3" stroke-linecap="round"/>
        <line x1="104" y1="132" x2="104" y2="152" stroke="${accent}" stroke-width="3" stroke-linecap="round"/>`;
    case 'sunrise':
      return `<line x1="20" y1="106" x2="140" y2="106" stroke="rgba(255,255,255,0.7)" stroke-width="3.5" stroke-linecap="round"/>
        <path d="M44 106 A36 36 0 0 1 116 106" fill="rgba(239,68,68,0.28)" stroke="${soft}" stroke-width="3.5"/>
        <line x1="80" y1="34" x2="80" y2="54" stroke="${accent}" stroke-width="3.5" stroke-linecap="round"/>
        <line x1="36" y1="54" x2="50" y2="68" stroke="${soft}" stroke-width="3" stroke-linecap="round"/>
        <line x1="124" y1="54" x2="110" y2="68" stroke="${soft}" stroke-width="3" stroke-linecap="round"/>`;
    case 'eye':
      return `<path d="M16 80 Q80 26, 144 80 Q80 134, 16 80 Z" stroke="rgba(255,255,255,0.75)" stroke-width="3.5" fill="rgba(5,5,6,0.55)"/>
        <circle cx="80" cy="80" r="24" stroke="${accent}" stroke-width="3.5" fill="rgba(239,68,68,0.22)"/>
        <circle cx="80" cy="80" r="10" fill="${soft}"/>`;
    case 'alpha':
      return `<rect x="24" y="24" width="112" height="112" rx="8" stroke="rgba(255,255,255,0.6)" stroke-width="3" fill="rgba(5,5,6,0.55)"/>
        <line x1="61" y1="24" x2="61" y2="136" stroke="rgba(255,255,255,0.25)" stroke-width="2"/>
        <line x1="99" y1="24" x2="99" y2="136" stroke="rgba(255,255,255,0.25)" stroke-width="2"/>
        <line x1="24" y1="61" x2="136" y2="61" stroke="rgba(255,255,255,0.25)" stroke-width="2"/>
        <line x1="24" y1="99" x2="136" y2="99" stroke="rgba(255,255,255,0.25)" stroke-width="2"/>
        <circle cx="42" cy="80" r="8" fill="${accent}"/>
        <circle cx="80" cy="42" r="8" fill="${soft}"/>
        <circle cx="118" cy="118" r="8" fill="#f4f4f5"/>`;
    case 'verity':
      return `<circle cx="38" cy="80" r="20" stroke="rgba(255,255,255,0.8)" stroke-width="3.5" fill="none"/>
        <rect x="66" y="60" width="36" height="40" stroke="${soft}" stroke-width="3.5" fill="none"/>
        <polygon points="128,60 148,100 108,100" stroke="${accent}" stroke-width="3.5" fill="none"/>`;
    default:
      return `<polygon points="80,22 132,52 132,108 80,138 28,108 28,52" stroke="rgba(255,255,255,0.6)" stroke-width="3" fill="rgba(5,5,6,0.5)"/>
        <polygon points="80,48 108,64 108,96 80,112 52,96 52,64" stroke="${accent}" stroke-width="3" fill="none"/>
        <circle cx="80" cy="80" r="9" fill="${soft}"/>`;
  }
};

export const getStaticPaths: GetStaticPaths = async () => {
  const projects = await getCollection('projects');
  return projects.map((project) => ({
    params: { slug: project.id },
    props: { project },
  }));
};

export const GET: APIRoute = async ({ props }) => {
  const { project } = props as {
    project: Awaited<ReturnType<typeof getCollection<'projects'>>>[number];
  };
  const visual = getProjectVisual(project.id, project.data.category, project.data.icon, 'hero');
  const titleLines = wrapLines(project.data.title, 28, 2);
  const summaryLines = wrapLines(project.data.summary, 66, 2);
  const tags = project.data.tags.slice(0, 4);

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
    <defs>
      <radialGradient id="g1" cx="18%" cy="18%" r="55%">
        <stop offset="0%" stop-color="#ef4444" stop-opacity="0.34"/>
        <stop offset="100%" stop-color="#050506" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="g2" cx="85%" cy="80%" r="55%">
        <stop offset="0%" stop-color="#991b1b" stop-opacity="0.45"/>
        <stop offset="100%" stop-color="#050506" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="1200" height="630" fill="#050506"/>
    <rect width="1200" height="630" fill="url(#g1)"/>
    <rect width="1200" height="630" fill="url(#g2)"/>

    <rect x="44" y="44" width="1112" height="542" rx="18" fill="#0c0c0f" fill-opacity="0.88" stroke="rgba(255,255,255,0.12)" stroke-width="1.5"/>

    <!-- Top badge & category -->
    <text x="92" y="122" fill="#fca5a5" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="20" font-weight="600" letter-spacing="1.5">${escapeXml(`${project.data.category.toUpperCase()}  ·  ${project.data.year}`)}</text>

    <!-- Right-side icon -->
    <g transform="translate(940, 125)">
      ${iconGraphic(visual.icon)}
    </g>

    <!-- Title -->
    ${titleLines
      .map(
        (line, i) =>
          `<text x="92" y="${215 + i * 68}" fill="#f4f4f5" font-family="system-ui, -apple-system, Segoe UI, Roboto, sans-serif" font-size="56" font-weight="700" letter-spacing="-1.2">${escapeXml(line)}</text>`
      )
      .join('\n    ')}

    <!-- Summary -->
    ${summaryLines
      .map(
        (line, i) =>
          `<text x="92" y="${(titleLines.length > 1 ? 355 : 300) + i * 36}" fill="#a1a1aa" font-family="system-ui, -apple-system, Segoe UI, Roboto, sans-serif" font-size="24">${escapeXml(line)}</text>`
      )
      .join('\n    ')}

    <!-- Tags -->
    <g transform="translate(92, 435)">
      ${tags
        .reduce<{ x: number; parts: string[] }>(
          (acc, tag) => {
            const w = Math.max(88, tag.length * 11 + 32);
            acc.parts.push(
              `<rect x="${acc.x}" y="0" width="${w}" height="38" rx="19" fill="rgba(239,68,68,0.14)" stroke="rgba(239,68,68,0.38)" stroke-width="1.2"/>` +
                `<text x="${acc.x + w / 2}" y="25" text-anchor="middle" fill="#fca5a5" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="16">${escapeXml(tag)}</text>`
            );
            acc.x += w + 12;
            return acc;
          },
          { x: 0, parts: [] }
        )
        .parts.join('\n      ')}
    </g>

    <!-- Footer -->
    <line x1="92" y1="514" x2="1108" y2="514" stroke="rgba(255,255,255,0.09)" stroke-width="1"/>
    <circle cx="102" cy="548" r="6" fill="#ef4444"/>
    <text x="120" y="555" fill="#e4e4e7" font-family="system-ui, -apple-system, Segoe UI, Roboto, sans-serif" font-size="20" font-weight="600">Zheng Jie Leow</text>
    <text x="1108" y="555" text-anchor="end" fill="#71717a" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="18">saffronrust.pages.dev</text>
  </svg>`;

  const png = await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toBuffer();

  return new Response(new Uint8Array(png), {
    headers: {
      'Content-Type': 'image/png',
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  });
};
