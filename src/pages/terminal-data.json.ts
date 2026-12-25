/**
 * Static JSON endpoint consumed lazily by `TerminalWidget.astro` on first open.
 * Emitting this once instead of inlining it into every HTML page saves ~25 KB per route
 * and lets browsers cache the terminal filesystem payload across navigations.
 */
import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { SITE } from '../data/site';
import { getBlogPosts } from '../data/blog';
import { getGitHubRepoProjects } from '../data/github';

function cleanMarkdownBody(body = '') {
  return body
    .replace(/^---[\s\S]*?---\s*/, '')
    .replace(/^import\s+.*$/gm, '')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '$1 ($2)')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/^[-*]\s+/gm, '• ')
    .replace(/\r?\n{3,}/g, '\n\n')
    .trim();
}

export const GET: APIRoute = async () => {
  const projectEntries = (await getCollection('projects')).sort(
    (a, b) => a.data.order - b.data.order
  );

  const curatedProjects = projectEntries.map((entry) => ({
    id: entry.id,
    cliFile: entry.data.cliFile ?? `${entry.id.replace(/-/g, '_')}.md`,
    title: entry.data.title,
    summary: entry.data.summary,
    highlights: entry.data.highlights ?? [],
    body: cleanMarkdownBody(entry.body ?? ''),
    category: entry.data.category,
    year: entry.data.year,
    repoUrl: entry.data.repoUrl,
    liveUrl: entry.data.liveUrl ?? null,
    blogUrl: entry.data.blogUrl ?? null,
    blogTitle: entry.data.blogTitle ?? null,
    blogLabel: entry.data.blogLabel ?? null,
    tags: entry.data.tags,
  }));

  const [githubRepos, blogPosts] = await Promise.all([
    getGitHubRepoProjects(projectEntries.map((entry) => entry.data.repoUrl)),
    getBlogPosts(),
  ]);

  const projects = [
    ...curatedProjects,
    ...githubRepos.map((repo) => ({
      id: repo.id,
      cliFile: `${repo.id.replace(/^gh-/, '').replace(/[^a-z0-9]+/g, '_')}.md`,
      title: repo.title,
      summary: repo.summary,
      highlights: [],
      body: repo.summary,
      category: repo.category,
      year: repo.year,
      repoUrl: repo.repoUrl,
      liveUrl: repo.liveUrl ?? null,
      blogUrl: null,
      blogTitle: null,
      blogLabel: null,
      tags: repo.tags,
    })),
  ];

  const payload = {
    profile: {
      name: SITE.name,
      handle: SITE.githubHandle,
      role: SITE.role,
      location: SITE.location,
      shortBio: SITE.shortBio,
      githubUrl: SITE.githubUrl,
      linkedinUrl: SITE.linkedinUrl,
      blogUrl: SITE.blogUrl,
      resumeUrl: '/resume.pdf',
      educationSummary:
        'BSc in Mathematical & Computer Sciences (Double Major, First Class Honours, CGPA 4.83), NTU (2022–2026) · CCDS Dean’s List · Exchange at The University of Edinburgh (School of Informatics, Sep–Dec 2024)',
      siliconHighlight: '2x2 INT4 Systolic Array ASIC (Tiny Tapeout GF 26f, 180 nm)',
      interests: 'Paper Rex (#WGAMING), Ado, Zenless Zone Zero (ZZZ)',
    },
    experience: SITE.experience,
    education: SITE.educationItems,
    contact: SITE.contactLinks,
    projects,
    blogPosts,
  };

  return new Response(JSON.stringify(payload), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
    },
  });
};
