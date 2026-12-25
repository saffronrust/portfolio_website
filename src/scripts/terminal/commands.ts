/**
 * Command handlers, Levenshtein typo suggestions, Tab autocomplete candidates,
 * easter eggs, and the crisp inline SVG AMD logo used by `neofetch`.
 */
import type { AchievementManager } from './achievements';
import type { SoundController } from './achievements';
import { applySiteTheme, isThemeName, THEME_NAMES, THEMES } from './themes';
import type { TerminalData, TerminalElements, TerminalProject, TerminalUI, ThemeName } from './types';

export const COMMANDS = [
  'help',
  'whoami',
  'neofetch',
  'experience',
  'education',
  'contact',
  'projects',
  'pwd',
  'tree',
  'ls',
  'cat',
  'cd',
  'open',
  'blog',
  'wafer',
  'resume',
  'achievements',
  'sound',
  'prx',
  'ado',
  'zzz',
  'amd',
  'rm',
  'theme',
  'clear',
  'reboot',
  'exit',
  'quit',
];

const OPEN_TARGETS = ['home', 'projects', 'contact', 'blog', 'github', 'linkedin', 'resume'];

const AMD_ASCII = [
  ' ▀████████████████',
  '   ▀██████████████',
  '     ▀▀▀▀▀▀▀▀█████',
  '    ▄        █████',
  '  ▄██        █████',
  '█████        █████',
  '█████▄▄▄▄▄▄  ▀████',
  '██████████▀    ▀██',
  '████████▀        █',
].join('\n');

function renderAmdLogoSvg(): SVGSVGElement {
  const rows = AMD_ASCII.split('\n');
  const cols = Math.max(...rows.map((r) => r.length));
  const NS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', `0 0 ${cols} ${rows.length * 2}`);
  svg.setAttribute('width', '108');
  svg.setAttribute('height', '108');
  svg.setAttribute('shape-rendering', 'crispEdges');
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', 'AMD logo');
  svg.setAttribute('class', 'shrink-0 block select-none');
  svg.style.color = 'var(--term-accent)';
  rows.forEach((row, r) => {
    for (let c = 0; c < row.length; c++) {
      const ch = row[c];
      if (ch !== '█' && ch !== '▀' && ch !== '▄') continue;
      const rect = document.createElementNS(NS, 'rect');
      rect.setAttribute('x', String(c));
      rect.setAttribute('y', String(ch === '▄' ? r * 2 + 1 : r * 2));
      rect.setAttribute('width', '1');
      rect.setAttribute('height', ch === '█' ? '2' : '1');
      rect.setAttribute('fill', 'currentColor');
      svg.appendChild(rect);
    }
  });
  return svg;
}

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp = Array.from({ length: m + 1 }, () => new Array<number>(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[m][n];
}

function suggestCommand(unknown: string): string | null {
  const q = unknown.toLowerCase();
  let best: string | null = null;
  let bestDist = 99;
  for (const candidate of COMMANDS) {
    const dist = levenshtein(q, candidate);
    if (dist < bestDist) {
      bestDist = dist;
      best = candidate;
    }
  }
  const maxAllowed = q.length <= 4 ? 1 : q.length <= 7 ? 2 : 3;
  return best && bestDist <= maxAllowed ? best : null;
}

export interface CommandContext {
  data: TerminalData;
  els: TerminalElements;
  ui: TerminalUI;
  achievements: AchievementManager;
  sound: SoundController;
  getCwd: () => string;
  setCwd: (next: string) => void;
  getTheme: () => ThemeName;
  setTheme: (next: ThemeName) => void;
  recordThemeTried: (next: ThemeName) => void;
  setOpen: (next: boolean, returnFocus?: boolean) => void;
  clearOutput: () => void;
  reboot: () => void;
  startPanic: (renderPanic: () => void) => void;
  runCommand: (raw: string) => void;
}

export function createCommandHandlers(ctx: CommandContext) {
  const { data, els, ui, achievements, sound } = ctx;
  const { profile, projects, blogPosts, experience, education, contact } = data;
  const { el, setAccentStyle, makeLink, appendBlock, printLine, scrollToBottom } = ui;

  const cwdAbsPath = () => {
    const cwd = ctx.getCwd();
    return cwd === '~' ? '/home/zjl' : `/home/zjl/${cwd.slice(2)}`;
  };

  const findProject = (rawName: string): TerminalProject | null => {
    const normalized = rawName
      .trim()
      .toLowerCase()
      .replace(/^\.\//, '')
      .replace(/^\/?projects\//, '');
    if (!normalized) return null;
    return (
      projects.find((p) => {
        const cli = p.cliFile.toLowerCase();
        const cliBase = cli.replace(/\.(md|mdx)$/, '');
        const id = p.id.toLowerCase();
        const idUnderscore = id.replace(/-/g, '_');
        return (
          normalized === cli ||
          normalized === cliBase ||
          normalized === id ||
          normalized === `${id}.md` ||
          normalized === `${id}.mdx` ||
          normalized === idUnderscore ||
          normalized === `${idUnderscore}.md`
        );
      }) || null
    );
  };

  const cmdHelp = () => {
    const wrap = el('div', 'space-y-1 text-[11px] sm:text-xs');
    const rows: [string, string][] = [
      ['help', 'list available commands'],
      ['whoami', 'short intro & role'],
      ['neofetch', 'ASCII AMD graphic + personal facts'],
      ['experience', 'work experience'],
      ['education', 'degrees, honours, exchange & activities'],
      ['contact', 'GitHub & LinkedIn links'],
      ['projects', 'alias for ls projects/'],
      ['pwd / tree', 'print working directory or VFS tree'],
      ['ls [dir]', 'list current dir, projects/, or blog/'],
      ['cat <file>', 'read about.txt, experience.md, education.md, contact.txt, or full project write-up'],
      ['cd <dir|project>', 'change cwd or open a project page'],
      ['open <target>', 'open page, repo, blog, or resume.pdf'],
      ['blog', 'list recent posts from saffronrust.blog'],
      ['wafer', 'interactive silicon wafer die yield map'],
      ['resume', 'show resume link (/resume.pdf)'],
      ['achievements', 'view unlocked hidden CLI badges'],
      ['sound [on|off|test]', 'toggle optional BIOS & key click audio'],
      ['prx / ado / zzz / amd', 'easter eggs'],
      ['theme <name> [--global]', `themes: ${THEME_NAMES.join(', ')}, reset`],
      ['clear / reboot / exit', 'clear, replay BIOS POST, or close'],
    ];
    for (const [cmd, desc] of rows) {
      const row = el('div', 'grid grid-cols-1 gap-0.5 sm:grid-cols-[12.5rem_1fr] sm:gap-2');
      row.appendChild(setAccentStyle(el('span', 'font-semibold', cmd), 'accent'));
      row.appendChild(setAccentStyle(el('span', '', desc), 'muted'));
      wrap.appendChild(row);
    }
    const hint = el(
      'p',
      'pt-1.5 text-[10px]',
      'Shortcuts: Tab autocomplete · Up/Down history · Ctrl+L clear · Ctrl+C cancel · Ctrl+K / / / Ctrl+` toggle'
    );
    wrap.appendChild(setAccentStyle(hint, 'muted'));
    appendBlock(wrap);
  };

  const cmdWhoami = () => {
    const wrap = el('div', 'space-y-1.5');
    const header = el('p', 'font-semibold', `${profile.name} (${profile.handle}) — ${profile.role}`);
    wrap.appendChild(setAccentStyle(header, 'soft'));
    wrap.appendChild(setAccentStyle(el('p', 'text-[11px] sm:text-xs leading-relaxed', profile.shortBio), 'text'));
    appendBlock(wrap);
  };

  const cmdNeofetch = () => {
    const container = el('div', 'flex flex-col gap-3 sm:flex-row sm:items-start sm:gap-5');
    const ascii = renderAmdLogoSvg();

    const info = el('div', 'min-w-0 flex-1 space-y-1 text-[11px] sm:text-xs');
    const title = el('p', 'font-semibold');
    title.appendChild(setAccentStyle(el('span', '', 'zjl'), 'accent'));
    title.appendChild(setAccentStyle(el('span', '', '@'), 'muted'));
    title.appendChild(setAccentStyle(el('span', '', 'amd-singapore'), 'accent'));
    info.appendChild(title);
    info.appendChild(setAccentStyle(el('p', '', '────────────────────────────'), 'muted'));

    const currentTheme = ctx.getTheme();
    const specs: [string, string][] = [
      ['Name', `${profile.name} (${profile.handle})`],
      ['Role', profile.role],
      ['Location', profile.location],
      ['Education', 'NTU BSc Math & CS'],
      ['Interests', profile.interests],
      ['Theme', `${currentTheme} (${THEMES[currentTheme]})`],
    ];

    for (const [k, v] of specs) {
      const row = el('p', 'break-words');
      row.appendChild(setAccentStyle(el('span', 'font-semibold', `${k}: `), 'soft'));
      row.appendChild(setAccentStyle(el('span', '', v), 'text'));
      info.appendChild(row);
    }

    const swatches = el('div', 'flex items-center gap-1.5 pt-1.5');
    for (const color of ['#ef4444', '#33ff66', '#91c1e7', '#f68b2f', '#e879f9', '#f5eff0']) {
      const dot = el('span', 'h-2.5 w-4 rounded-sm');
      dot.style.backgroundColor = color;
      swatches.appendChild(dot);
    }
    info.appendChild(swatches);

    container.appendChild(ascii);
    container.appendChild(info);
    appendBlock(container);
  };

  const cmdExperience = () => {
    const wrap = el('div', 'space-y-2.5 text-[11px] sm:text-xs');
    wrap.appendChild(setAccentStyle(el('p', 'font-semibold', '=== experience.md ==='), 'accent'));

    for (const item of experience) {
      const card = el('div', 'space-y-1 border-l-2 pl-2.5');
      card.style.borderColor = 'var(--term-accent-border)';
      const header = el('p', 'font-semibold');
      header.appendChild(setAccentStyle(el('span', '', `${item.role} · ${item.company}`), 'soft'));
      card.appendChild(header);
      card.appendChild(setAccentStyle(el('p', 'text-[10px]', `${item.period} · ${item.meta}`), 'muted'));
      if (Array.isArray(item.bullets) && item.bullets.length > 0) {
        const list = el('ul', 'space-y-0.5 leading-relaxed');
        for (const bullet of item.bullets) {
          list.appendChild(setAccentStyle(el('li', '', `• ${bullet}`), 'text'));
        }
        card.appendChild(list);
      }
      if (Array.isArray(item.tags) && item.tags.length > 0) {
        card.appendChild(setAccentStyle(el('p', 'text-[10px]', `Tags: ${item.tags.join(', ')}`), 'muted'));
      }
      wrap.appendChild(card);
    }

    const links = el('div', 'flex flex-wrap gap-3 pt-1 text-[10px]');
    links.appendChild(makeLink('View Full Résumé ↗', profile.resumeUrl, true));
    links.appendChild(makeLink('LinkedIn ↗', profile.linkedinUrl, true));
    wrap.appendChild(links);
    appendBlock(wrap);
  };

  const cmdEducation = () => {
    const wrap = el('div', 'space-y-2.5 text-[11px] sm:text-xs');
    wrap.appendChild(setAccentStyle(el('p', 'font-semibold', '=== education.md ==='), 'accent'));

    for (const item of education) {
      const card = el('div', 'space-y-1 border-l-2 pl-2.5');
      card.style.borderColor = 'var(--term-accent-border)';
      card.appendChild(setAccentStyle(el('p', 'font-semibold', `${item.program}`), 'soft'));
      card.appendChild(setAccentStyle(el('p', 'text-[10px]', `${item.institution} · ${item.period} · ${item.meta}`), 'muted'));
      if (item.highlight) card.appendChild(setAccentStyle(el('p', 'font-medium', item.highlight), 'accent'));
      if (item.summary) card.appendChild(setAccentStyle(el('p', 'leading-relaxed', item.summary), 'text'));
      if (Array.isArray(item.activities) && item.activities.length > 0) {
        card.appendChild(setAccentStyle(el('p', 'pt-0.5 text-[10px] font-semibold uppercase tracking-wider', 'Activities'), 'soft'));
        for (const act of item.activities) {
          card.appendChild(setAccentStyle(el('p', 'leading-relaxed', `• ${act}`), 'text'));
        }
      }
      if (item.link && item.link.href) {
        card.appendChild(makeLink(`${item.link.label} →`, item.link.href, false));
      }
      if (Array.isArray(item.tags) && item.tags.length > 0) {
        card.appendChild(setAccentStyle(el('p', 'text-[10px]', `Tags: ${item.tags.join(', ')}`), 'muted'));
      }
      wrap.appendChild(card);
    }

    appendBlock(wrap);
  };

  const cmdContact = () => {
    const wrap = el('div', 'space-y-1.5 text-[11px] sm:text-xs');
    wrap.appendChild(setAccentStyle(el('p', 'font-semibold', '=== contact.txt ==='), 'accent'));
    for (const item of contact) {
      const row = el('div', 'flex flex-wrap items-baseline gap-x-2 pl-2');
      row.appendChild(setAccentStyle(el('span', 'font-semibold', `${item.label}:`), 'soft'));
      row.appendChild(makeLink(item.handle, item.href, item.external));
      wrap.appendChild(row);
    }
    const footer = el('div', 'flex flex-wrap gap-3 pt-1 text-[10px]');
    footer.appendChild(makeLink('Open /contact →', '/contact', false));
    footer.appendChild(makeLink('View résumé PDF ↗', profile.resumeUrl, true));
    wrap.appendChild(footer);
    appendBlock(wrap);
  };

  const cmdBlog = () => {
    const wrap = el('div', 'space-y-1.5 text-[11px] sm:text-xs');
    wrap.appendChild(setAccentStyle(el('p', 'font-semibold', '=== blog/ (saffronrust.blog) ==='), 'accent'));
    for (const post of blogPosts) {
      const row = el('div', 'flex flex-wrap items-baseline gap-x-2 gap-y-0.5 pl-2');
      const meta = post.readingTime ? `[${post.date} · ${post.readingTime}]` : `[${post.date}]`;
      row.appendChild(setAccentStyle(el('span', 'shrink-0', meta), 'muted'));
      row.appendChild(makeLink(post.title, post.url, true));
      wrap.appendChild(row);
    }
    const footer = el('div', 'flex flex-wrap gap-3 pt-1 text-[10px]');
    footer.appendChild(makeLink('Visit saffronrust.blog ↗', profile.blogUrl, true));
    footer.appendChild(setAccentStyle(el('span', '', "Tip: 'open blog' opens in a new tab"), 'muted'));
    wrap.appendChild(footer);
    appendBlock(wrap);
  };

  const cmdTree = (rawArg: string) => {
    const cwd = ctx.getCwd();
    const target = (rawArg || '').trim().toLowerCase().replace(/^\.\//, '').replace(/\/$/, '');
    const scope = target || (cwd === '~' ? '~' : cwd.slice(2));
    const lines: string[] = [];

    if (scope === '~' || scope === '/home/zjl') {
      lines.push('/home/zjl/', '├── about.txt', '├── experience.md', '├── education.md', '├── contact.txt', '├── resume.pdf', '├── projects/');
      projects.forEach((p, idx) => {
        lines.push(`│   ${idx === projects.length - 1 ? '└──' : '├──'} ${p.cliFile}`);
      });
      lines.push('└── blog/');
      blogPosts.forEach((post, idx) => {
        const slug = (post.url.split('/').filter(Boolean).pop() || `post_${idx + 1}`) + '.md';
        lines.push(`    ${idx === blogPosts.length - 1 ? '└──' : '├──'} ${slug}`);
      });
    } else if (scope === 'projects') {
      lines.push('/home/zjl/projects/');
      projects.forEach((p, idx) => {
        lines.push(`${idx === projects.length - 1 ? '└──' : '├──'} ${p.cliFile}  (${p.year})`);
      });
    } else if (scope === 'blog') {
      lines.push('/home/zjl/blog/');
      blogPosts.forEach((post, idx) => {
        lines.push(`${idx === blogPosts.length - 1 ? '└──' : '├──'} ${post.title}  [${post.date}]`);
      });
    } else {
      printLine(`tree: ${rawArg}: No such directory`, 'soft');
      return;
    }

    const pre = el('pre', 'font-mono text-[11px] leading-snug overflow-x-auto', lines.join('\n'));
    appendBlock(setAccentStyle(pre, 'text'));
    achievements.unlock('explorer');
  };

  const cmdLs = (arg: string) => {
    const cwd = ctx.getCwd();
    const raw = (arg || '').trim().toLowerCase().replace(/^\.\//, '');
    const effective = raw || (cwd === '~' ? '~' : cwd.slice(2));
    if (effective === 'blog' || effective === 'blog/') {
      cmdBlog();
      return;
    }
    if (effective && effective !== 'projects' && effective !== 'projects/' && effective !== '~' && effective !== '.') {
      printLine(`ls: cannot access '${arg}': No such file or directory`, 'soft');
      return;
    }

    const wrap = el('div', 'space-y-1.5 text-[11px] sm:text-xs');
    if (effective === '~' || (effective === '.' && cwd === '~')) {
      const rootRow = el('div', 'flex flex-wrap gap-x-5 gap-y-1 pb-1');
      rootRow.appendChild(setAccentStyle(el('span', '', 'about.txt'), 'text'));
      rootRow.appendChild(setAccentStyle(el('span', '', 'experience.md'), 'text'));
      rootRow.appendChild(setAccentStyle(el('span', '', 'education.md'), 'text'));
      rootRow.appendChild(setAccentStyle(el('span', '', 'contact.txt'), 'text'));
      rootRow.appendChild(setAccentStyle(el('span', '', 'resume.pdf'), 'soft'));
      rootRow.appendChild(setAccentStyle(el('span', 'font-semibold', 'projects/'), 'accent'));
      rootRow.appendChild(setAccentStyle(el('span', 'font-semibold', 'blog/'), 'accent'));
      wrap.appendChild(rootRow);
    }

    wrap.appendChild(setAccentStyle(el('p', 'text-[10px] uppercase tracking-wider', 'projects/'), 'muted'));
    for (const project of projects) {
      const row = el('div', 'flex flex-wrap items-baseline gap-x-2 gap-y-0.5 pl-2');
      row.appendChild(setAccentStyle(el('span', 'font-semibold', project.cliFile), 'accent'));
      row.appendChild(setAccentStyle(el('span', '', `[${project.year}]`), 'muted'));
      row.appendChild(makeLink(project.title, `/projects/${project.id}`, false));
      wrap.appendChild(row);
    }
    wrap.appendChild(setAccentStyle(el('p', 'pt-1 text-[10px]', 'Try: cd projects/ · tree · cat systolic_array.md'), 'muted'));
    appendBlock(wrap);
  };

  const cmdResume = () => {
    const wrap = el('div', 'space-y-1.5 text-[11px] sm:text-xs');
    wrap.appendChild(setAccentStyle(el('p', 'font-semibold', '=== resume.pdf ==='), 'accent'));
    wrap.appendChild(setAccentStyle(el('p', '', `${profile.name} — ${profile.role}`), 'soft'));
    wrap.appendChild(setAccentStyle(el('p', '', 'Experience: AMD (Full-time & Intern), iStaging (Intern)'), 'text'));
    wrap.appendChild(setAccentStyle(el('p', '', 'Education: NTU BSc Math & CS (FCH, 4.83) · UoE Informatics Exchange'), 'muted'));
    const links = el('div', 'flex flex-wrap gap-3 pt-1');
    links.appendChild(makeLink('View / Download resume.pdf ↗', profile.resumeUrl, true));
    links.appendChild(makeLink('LinkedIn ↗', profile.linkedinUrl, true));
    wrap.appendChild(links);
    appendBlock(wrap);
  };

  const cmdCat = (rawArg: string) => {
    const arg = (rawArg || '').trim();
    if (!arg) {
      printLine('Usage: cat <filename> (e.g. cat about.txt, cat systolic_array.md)', 'soft');
      return;
    }

    const norm = arg.toLowerCase().replace(/^\.\//, '');
    if (norm === 'about.txt' || norm === 'about') {
      const wrap = el('div', 'space-y-1.5 text-[11px] sm:text-xs');
      wrap.appendChild(setAccentStyle(el('p', 'font-semibold', '=== about.txt ==='), 'accent'));
      wrap.appendChild(setAccentStyle(el('p', '', `${profile.name} — ${profile.role}`), 'soft'));
      wrap.appendChild(setAccentStyle(el('p', 'leading-relaxed', profile.shortBio), 'text'));
      wrap.appendChild(setAccentStyle(el('p', 'leading-relaxed', profile.educationSummary), 'muted'));
      const links = el('div', 'flex flex-wrap gap-3 pt-1');
      links.appendChild(makeLink('GitHub ↗', profile.githubUrl, true));
      links.appendChild(makeLink('LinkedIn ↗', profile.linkedinUrl, true));
      links.appendChild(makeLink('Résumé PDF ↗', profile.resumeUrl, true));
      links.appendChild(makeLink('/contact', '/contact', false));
      wrap.appendChild(links);
      appendBlock(wrap);
      return;
    }
    if (norm === 'resume.pdf' || norm === 'resume') return cmdResume();
    if (norm === 'experience.md' || norm === 'experience') return cmdExperience();
    if (norm === 'education.md' || norm === 'education') return cmdEducation();
    if (norm === 'contact.txt' || norm === 'contact') return cmdContact();

    const project = findProject(arg);
    if (!project) {
      const valid = ['about.txt', 'experience.md', 'education.md', 'contact.txt', 'resume.pdf', ...projects.map((p) => p.cliFile)].join(', ');
      printLine(`cat: ${arg}: No such file. Available: ${valid}`, 'soft');
      return;
    }

    const wrap = el('div', 'space-y-1.5 text-[11px] sm:text-xs');
    wrap.appendChild(setAccentStyle(el('p', 'font-semibold', `=== projects/${project.cliFile} ===`), 'accent'));
    wrap.appendChild(setAccentStyle(el('p', 'font-semibold', `${project.title} (${project.year} · ${project.category})`), 'soft'));
    wrap.appendChild(setAccentStyle(el('p', 'leading-relaxed', project.summary), 'text'));
    if (Array.isArray(project.highlights) && project.highlights.length > 0) {
      wrap.appendChild(setAccentStyle(el('p', 'pt-1 text-[10px] font-semibold uppercase tracking-wider', 'Highlights'), 'soft'));
      for (const h of project.highlights) {
        wrap.appendChild(setAccentStyle(el('p', 'leading-relaxed', `• ${h}`), 'text'));
      }
    }
    if (project.body) {
      wrap.appendChild(setAccentStyle(el('p', 'pt-1 text-[10px] font-semibold uppercase tracking-wider', 'Details'), 'soft'));
      const bodyBlock = el('div', 'space-y-1.5 leading-relaxed');
      for (const para of project.body.split(/\n{2,}/)) {
        const clean = para.trim();
        if (clean) bodyBlock.appendChild(setAccentStyle(el('p', 'whitespace-pre-line', clean), 'text'));
      }
      wrap.appendChild(bodyBlock);
    }
    if (Array.isArray(project.tags) && project.tags.length > 0) {
      wrap.appendChild(setAccentStyle(el('p', '', `Tags: ${project.tags.join(', ')}`), 'muted'));
    }
    const links = el('div', 'flex flex-wrap gap-3 pt-1');
    links.appendChild(makeLink('Project page →', `/projects/${project.id}`, false));
    links.appendChild(makeLink('GitHub ↗', project.repoUrl, true));
    if (project.liveUrl) links.appendChild(makeLink('Live demo ↗', project.liveUrl, true));
    if (project.blogUrl) links.appendChild(makeLink(`${project.blogLabel || 'Blog post'} ↗`, project.blogUrl, true));
    wrap.appendChild(links);
    appendBlock(wrap);
  };

  const cmdCd = (rawArg: string) => {
    const target = (rawArg || '').trim().toLowerCase().replace(/^\.\//, '').replace(/\/+$/, '');
    if (!target || target === '~' || target === '/home/zjl' || target === '/' || target === '..') {
      ctx.setCwd('~');
      achievements.unlock('explorer');
      return;
    }
    if (target === 'projects') {
      ctx.setCwd('~/projects');
      achievements.unlock('explorer');
      printLine('Entered ~/projects. Try ls, tree, or cat systolic_array.md.', 'muted', 'text-[11px]');
      return;
    }
    if (target === 'blog') {
      ctx.setCwd('~/blog');
      achievements.unlock('explorer');
      printLine('Entered ~/blog. Try ls or tree to browse posts.', 'muted', 'text-[11px]');
      return;
    }
    if (target === 'contact') {
      printLine('Navigating to /contact ...', 'accent');
      window.location.href = '/contact';
      return;
    }
    const project = findProject(target);
    if (project) {
      printLine(`Navigating to /projects/${project.id} ...`, 'accent');
      window.location.href = `/projects/${project.id}`;
      return;
    }
    printLine(`cd: ${rawArg}: No such directory. Try 'cd projects/', 'cd blog/', 'cd ..', or 'cd projects/daybreak'.`, 'soft');
  };

  const cmdOpen = (rawArg: string) => {
    const parts = (rawArg || '').trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) {
      printLine('Usage: open <home|projects|contact|blog|github|linkedin|resume|project> [--repo|--blog|--live]', 'soft');
      return;
    }
    const target = parts[0].toLowerCase();
    const flag = (parts[1] || '').toLowerCase();

    if (target === 'home' || target === '~') {
      printLine('Opening / ...', 'accent');
      window.location.href = '/';
      return;
    }
    if (target === 'projects' || target === 'projects/') {
      printLine('Opening /projects ...', 'accent');
      window.location.href = '/projects';
      return;
    }
    if (target === 'contact') {
      printLine('Opening /contact ...', 'accent');
      window.location.href = '/contact';
      return;
    }
    if (target === 'blog') {
      printLine(`Opening ${profile.blogUrl} ...`, 'accent');
      window.open(profile.blogUrl, '_blank', 'noopener,noreferrer');
      return;
    }
    if (target === 'github') {
      printLine(`Opening ${profile.githubUrl} ...`, 'accent');
      window.open(profile.githubUrl, '_blank', 'noopener,noreferrer');
      return;
    }
    if (target === 'linkedin') {
      printLine(`Opening ${profile.linkedinUrl} ...`, 'accent');
      window.open(profile.linkedinUrl, '_blank', 'noopener,noreferrer');
      return;
    }
    if (target === 'resume' || target === 'resume.pdf') {
      printLine(`Opening ${profile.resumeUrl} ...`, 'accent');
      window.open(profile.resumeUrl, '_blank', 'noopener,noreferrer');
      return;
    }
    const project = findProject(target);
    if (project) {
      if (flag === '--repo' || flag === 'repo') {
        printLine(`Opening ${project.repoUrl} ...`, 'accent');
        window.open(project.repoUrl, '_blank', 'noopener,noreferrer');
        return;
      }
      if (flag === '--blog' || flag === 'blog') {
        if (project.blogUrl) {
          printLine(`Opening ${project.blogUrl} ...`, 'accent');
          window.open(project.blogUrl, '_blank', 'noopener,noreferrer');
        } else {
          printLine(`No blog post linked for ${project.title}.`, 'soft');
        }
        return;
      }
      if (flag === '--live' || flag === 'live') {
        if (project.liveUrl) {
          printLine(`Opening ${project.liveUrl} ...`, 'accent');
          window.open(project.liveUrl, '_blank', 'noopener,noreferrer');
        } else {
          printLine(`No live deployment linked for ${project.title}.`, 'soft');
        }
        return;
      }
      printLine(`Opening /projects/${project.id} ...`, 'accent');
      window.location.href = `/projects/${project.id}`;
      return;
    }
    printLine(`open: unknown target '${parts[0]}'. Try 'open blog', 'open resume', or 'open daybreak'.`, 'soft');
  };

  const cmdTheme = (rawArg: string) => {
    const tokens = (rawArg || '').trim().toLowerCase().split(/\s+/).filter(Boolean);
    const next = tokens[0] || '';
    const isGlobal = tokens.includes('--global') || tokens.includes('-g');
    const isLocal = tokens.includes('--local');

    if (!next) {
      const siteTheme = document.documentElement.getAttribute('data-site-theme') || 'red';
      const wrap = el('div', 'space-y-1 text-[11px] sm:text-xs');
      wrap.appendChild(setAccentStyle(el('p', '', `Terminal: ${ctx.getTheme()} · Site: ${siteTheme}`), 'soft'));
      for (const name of THEME_NAMES) {
        const marker = name === ctx.getTheme() ? '*' : ' ';
        wrap.appendChild(setAccentStyle(el('p', '', `${marker} ${name} — ${THEMES[name]}`), name === ctx.getTheme() ? 'accent' : 'muted'));
      }
      wrap.appendChild(setAccentStyle(el('p', 'pt-1 text-[10px]', 'Usage: theme <name> [--global] | theme reset'), 'muted'));
      appendBlock(wrap);
      return;
    }

    if (next === 'reset' || next === 'default') {
      ctx.setTheme('red');
      els.panel.setAttribute('data-term-theme', 'red');
      applySiteTheme('red', els.syncBtn);
      ctx.recordThemeTried('red');
      printLine("Reset terminal and site theme to 'red' (default).", 'accent');
      return;
    }

    if (!isThemeName(next)) {
      printLine(`theme: unknown preset '${next}'. Available: ${THEME_NAMES.join(', ')}, reset`, 'soft');
      return;
    }

    ctx.setTheme(next);
    els.panel.setAttribute('data-term-theme', next);
    ctx.recordThemeTried(next);
    if (isGlobal && !isLocal) {
      applySiteTheme(next, els.syncBtn);
      printLine(`Applied '${next}' (${THEMES[next]}) to terminal + entire site.`, 'accent');
      if (next !== 'red') achievements.unlock('global_ricer');
    } else {
      printLine(`Terminal theme switched to '${next}'. Add '--global' to sync the whole site.`, 'accent');
    }
  };

  const renderEggBox = (title: string, body: string, achId: string) => {
    const box = el('div', 'rounded border px-3 py-2 space-y-1 text-[11px] sm:text-xs');
    box.style.borderColor = 'var(--term-accent-border)';
    box.style.backgroundColor = 'var(--term-accent-bg)';
    box.appendChild(setAccentStyle(el('p', 'font-bold tracking-wider', title), 'accent'));
    box.appendChild(setAccentStyle(el('p', '', body), 'soft'));
    appendBlock(box);
    achievements.unlock(achId);
  };

  const cmdRm = (rawArg: string) => {
    const normalized = (rawArg || '').trim().replace(/\s+/g, ' ');
    const isNuclear =
      /(^|\s)(-rf|-fr|-r\s+-f|-f\s+-r)(\s|$)/i.test(normalized) &&
      /\s\/(\s|\*|$)/.test(` ${normalized}`);
    if (!isNuclear) {
      sound.error();
      printLine(`rm: cannot remove '${rawArg || ''}': Read-only filesystem`, 'soft');
      return;
    }

    ctx.startPanic(() => {
      sound.panic();
      const panicBox = el('div', 'term-crash-screen rounded border p-3 space-y-1 text-[11px] font-mono');
      const header = el('p', 'font-bold tracking-wider', '*** KERNEL PANIC — NOT SYNCING ***');
      header.style.color = '#f87171';
      panicBox.appendChild(header);
      appendBlock(panicBox);

      const steps = [
        'rm: removing /home/zjl/projects/systolic_array.md ...',
        'rm: removing /home/zjl/projects/daybreak.md ...',
        'FATAL: MISR 0xB827 -> 0xDEAD [SILICON DESYNC]',
        'Call Trace: __zjl_bios_panic+0x42/0x100',
        'Automatic recovery initiated. Rebooting in 2s...',
      ];
      steps.forEach((msg, idx) => {
        setTimeout(() => {
          const line = el('p', 'break-words', msg);
          line.style.color = idx >= 2 ? '#fca5a5' : '#e4e4e7';
          panicBox.appendChild(line);
          scrollToBottom();
        }, idx * 240);
      });
    });
  };

  const dispatch = (cmd: string, arg: string) => {
    switch (cmd) {
      case 'help': return cmdHelp();
      case 'whoami': return cmdWhoami();
      case 'neofetch': return cmdNeofetch();
      case 'experience': return cmdExperience();
      case 'education': return cmdEducation();
      case 'contact': return cmdContact();
      case 'projects': return cmdLs('projects/');
      case 'pwd':
        printLine(cwdAbsPath(), 'soft');
        achievements.unlock('explorer');
        return;
      case 'tree': return cmdTree(arg);
      case 'ls': return cmdLs(arg);
      case 'cat': return cmdCat(arg);
      case 'cd': return cmdCd(arg);
      case 'open': return cmdOpen(arg);
      case 'blog': return cmdBlog();
      case 'wafer': {
        import('./wafer')
          .then(({ renderWaferMap }) => {
            renderWaferMap(ui, () => sound.tick(), (id) => achievements.unlock(id));
          })
          .catch(() => {
            printLine('Failed to load wafer map module.', 'soft');
          });
        return;
      }
      case 'resume': return cmdResume();
      case 'achievements': return achievements.cmdAchievements(arg);
      case 'sound': return achievements.cmdSound(arg);
      case 'rm': return cmdRm(arg);
      case 'prx': return renderEggBox('#WGAMING', 'Choo choo.', 'w_gaming');
      case 'ado': return renderEggBox('Gyaru', 'Cho kawaii. Asobitai.', 'ado_fan');
      case 'zzz': return renderEggBox('Favourite agent', 'Yixuan.', 'zzz_main');
      case 'amd': return renderEggBox('Target Stock Price', '$2000', 'amd_bull');
      case 'theme': return cmdTheme(arg);
      case 'clear': return ctx.clearOutput();
      case 'reboot': return ctx.reboot();
      case 'exit':
      case 'quit':
        ctx.setOpen(false, true);
        return;
      default: {
        sound.error();
        const suggestion = suggestCommand(cmd);
        if (suggestion) {
          const p = el('p', 'flex flex-wrap items-center gap-1.5 break-words');
          p.appendChild(setAccentStyle(el('span', '', `command not found: ${cmd}. Did you mean`), 'soft'));
          const btn = el('button', 'underline underline-offset-2 font-semibold transition-opacity hover:opacity-80', suggestion);
          btn.type = 'button';
          setAccentStyle(btn, 'accent');
          btn.addEventListener('click', () => {
            ctx.runCommand(arg ? `${suggestion} ${arg}` : suggestion);
            els.input.focus();
          });
          p.appendChild(btn);
          p.appendChild(setAccentStyle(el('span', '', '?'), 'soft'));
          appendBlock(p);
          achievements.unlock('typo_king');
        } else {
          printLine(`command not found: ${cmd}. Type 'help' to see available commands.`, 'soft');
        }
      }
    }
  };

  const getAutocompleteCandidates = (value: string) => {
    const hasTrailingSpace = /\s$/.test(value);
    const parts = value.trimStart().split(/\s+/);
    if (parts.length <= 1 && !hasTrailingSpace) {
      const prefix = (parts[0] || '').toLowerCase();
      return { mode: 'cmd' as const, cmd: '', matches: COMMANDS.filter((c) => c.startsWith(prefix)) };
    }
    const cmd = parts[0].toLowerCase();
    const partial = hasTrailingSpace ? '' : parts.slice(1).join(' ').toLowerCase();

    if (cmd === 'cat') {
      const files = [
        'about.txt',
        'experience.md',
        'education.md',
        'contact.txt',
        'resume.pdf',
        ...projects.map((p) => p.cliFile),
        ...projects.map((p) => `projects/${p.cliFile}`),
      ];
      return { mode: 'arg' as const, cmd, matches: files.filter((f) => f.toLowerCase().startsWith(partial)) };
    }
    if (cmd === 'ls') {
      return { mode: 'arg' as const, cmd, matches: ['projects/', 'blog/'].filter((f) => f.startsWith(partial)) };
    }
    if (cmd === 'cd') {
      const targets = ['~', 'projects/', 'blog/', 'contact', ...projects.map((p) => `projects/${p.id}`)];
      return { mode: 'arg' as const, cmd, matches: targets.filter((t) => t.toLowerCase().startsWith(partial)) };
    }
    if (cmd === 'open') {
      const targets = [...OPEN_TARGETS, ...projects.map((p) => p.id)];
      return { mode: 'arg' as const, cmd, matches: targets.filter((t) => t.toLowerCase().startsWith(partial)) };
    }
    if (cmd === 'theme') {
      return { mode: 'arg' as const, cmd, matches: [...THEME_NAMES, 'reset'].filter((t) => t.startsWith(partial)) };
    }
    if (cmd === 'sound') {
      return { mode: 'arg' as const, cmd, matches: ['on', 'off', 'test'].filter((t) => t.startsWith(partial)) };
    }
    return { mode: 'none' as const, cmd: '', matches: [] as string[] };
  };

  return { dispatch, getAutocompleteCandidates };
}
