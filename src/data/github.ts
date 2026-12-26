import { SITE } from './site';
import { fetchWithTimeout } from './fetch';

export interface GitHubRepoProject {
  id: string;
  title: string;
  summary: string;
  category: string;
  year: string;
  repoUrl: string;
  liveUrl?: string;
  tags: string[];
  pushedAt: string;
  createdAt: string;
  stars: number;
}

interface RawGitHubRepo {
  name?: string;
  description?: string | null;
  html_url?: string;
  homepage?: string | null;
  language?: string | null;
  topics?: string[];
  fork?: boolean;
  archived?: boolean;
  private?: boolean;
  pushed_at?: string;
  created_at?: string;
  stargazers_count?: number;
}

const IGNORED_REPOS = new Set(['saffronrust', 'portfolio_website']);

const normalizeRepoUrl = (url: string): string =>
  url
    .trim()
    .toLowerCase()
    .replace(/\/+$/, '')
    .replace(/\.git$/, '');

const formatRepoTitle = (name: string): string =>
  name
    .replace(/[-_]+/g, ' ')
    .trim()
    .split(/\s+/)
    .map((word) => {
      if (word.length <= 3 && word === word.toUpperCase()) return word;
      if (/[A-Z].*[a-z]|[a-z].*[A-Z]/.test(word)) return word;
      return word.charAt(0).toUpperCase() + word.slice(1);
    })
    .join(' ');

const normalizeLiveUrl = (homepage?: string | null): string | undefined => {
  if (!homepage) return undefined;
  const trimmed = homepage.trim();
  if (!trimmed) return undefined;
  const withScheme = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(withScheme);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:' ? parsed.href : undefined;
  } catch {
    return undefined;
  }
};

let cachedRepos: Promise<RawGitHubRepo[]> | null = null;

const fetchPublicRepos = async (): Promise<RawGitHubRepo[]> => {
  if (!cachedRepos) {
    cachedRepos = (async () => {
      const username = SITE.githubHandle.replace(/^@/, '').trim();
      const url = `https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=pushed&per_page=100`;
      try {
        const headers: Record<string, string> = {
          Accept: 'application/vnd.github+json',
          'User-Agent': `${username}-portfolio-build`,
        };
        const token = import.meta.env.GITHUB_TOKEN;
        if (token) {
          headers.Authorization = `Bearer ${token}`;
        }

        const response = await fetchWithTimeout(url, { headers });
        if (!response.ok) return [];

        const data = await response.json();
        return Array.isArray(data) ? (data as RawGitHubRepo[]) : [];
      } catch {
        return [];
      }
    })();
  }
  return cachedRepos;
};

/**
 * Returns a map of normalized repository URL → `pushed_at` Unix timestamp (ms)
 * for all public repos, reusing the build-time cached API response so curated
 * write-ups can be sorted chronologically alongside auto-discovered repos.
 */
export const getGitHubRepoPushDates = async (): Promise<Map<string, number>> => {
  const repos = await fetchPublicRepos();
  const map = new Map<string, number>();
  for (const repo of repos) {
    if (!repo.html_url || !repo.pushed_at) continue;
    const ts = new Date(repo.pushed_at).getTime();
    if (!Number.isNaN(ts)) {
      map.set(normalizeRepoUrl(repo.html_url), ts);
    }
  }
  return map;
};

/**
 * Returns a map of normalized repository URL → `created_at` Unix timestamp (ms)
 * for all public repos, reusing the build-time cached API response so `/projects`
 * can sort projects chronologically by creation date.
 */
export const getGitHubRepoCreatedDates = async (): Promise<Map<string, number>> => {
  const repos = await fetchPublicRepos();
  const map = new Map<string, number>();
  for (const repo of repos) {
    if (!repo.html_url || !repo.created_at) continue;
    const ts = new Date(repo.created_at).getTime();
    if (!Number.isNaN(ts)) {
      map.set(normalizeRepoUrl(repo.html_url), ts);
    }
  }
  return map;
};

/**
 * Discovers public GitHub repositories for the project archive and terminal CLI
 * once per build. Excludes forks, archived/private repos, entries in `IGNORED_REPOS`,
 * repos without a description, and any URL present in `excludeRepoUrls` so curated
 * Content Collection write-ups always take priority.
 *
 * Set `GITHUB_TOKEN` in the build environment to raise GitHub API rate limits.
 * Falls back to `[]` if the API is unavailable so builds never fail.
 */
export const getGitHubRepoProjects = async (
  excludeRepoUrls: string[] = []
): Promise<GitHubRepoProject[]> => {
  const excluded = new Set(excludeRepoUrls.map(normalizeRepoUrl));
  const repos = await fetchPublicRepos();

  return repos
    .filter((repo) => {
      if (!repo.name || !repo.html_url) return false;
      if (repo.fork || repo.archived || repo.private) return false;
      if (IGNORED_REPOS.has(repo.name.toLowerCase())) return false;
      if (!repo.description || !repo.description.trim()) return false;
      if (excluded.has(normalizeRepoUrl(repo.html_url))) return false;
      return true;
    })
    .sort((a, b) => {
      const ta = a.pushed_at ? new Date(a.pushed_at).getTime() : 0;
      const tb = b.pushed_at ? new Date(b.pushed_at).getTime() : 0;
      return tb - ta;
    })
    .map((repo) => {
      const name = repo.name as string;
      const year = repo.pushed_at ? String(new Date(repo.pushed_at).getUTCFullYear()) : 'Recent';
      const language = repo.language?.trim();
      const topics = Array.isArray(repo.topics)
        ? repo.topics.filter((t) => typeof t === 'string' && t.trim().length > 0)
        : [];
      const tags = Array.from(
        new Set([...(language ? [language] : []), ...topics])
      ).slice(0, 4);

      return {
        id: `gh-${name.toLowerCase()}`,
        title: formatRepoTitle(name),
        summary: (repo.description as string).trim(),
        category: language || 'Open Source',
        year,
        repoUrl: repo.html_url as string,
        liveUrl: normalizeLiveUrl(repo.homepage),
        tags,
        pushedAt: repo.pushed_at || '',
        createdAt: repo.created_at || '',
        stars: typeof repo.stargazers_count === 'number' ? repo.stargazers_count : 0,
      };
    });
};
