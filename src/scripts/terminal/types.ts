/**
 * Shared TypeScript interfaces for the lazy-loaded BIOS CLI terminal,
 * `/terminal-data.json` payload, themes, and achievement metadata.
 */
import type { BlogPost, ContactLink, EducationItem, ExperienceItem } from '../../data/site';

export type ThemeName = 'red' | 'gold' | 'ado' | 'zzz' | 'prx';
export type AchievementTier = 'milestone' | 'grand' | 'platinum';
export type TextRole = 'accent' | 'soft' | 'muted' | 'text';

export interface TerminalProject {
  id: string;
  cliFile: string;
  title: string;
  summary: string;
  highlights: string[];
  body: string;
  category: string;
  year: string;
  repoUrl: string;
  liveUrl: string | null;
  blogUrl: string | null;
  blogTitle: string | null;
  blogLabel: string | null;
  tags: string[];
}

export interface TerminalProfile {
  name: string;
  handle: string;
  role: string;
  location: string;
  shortBio: string;
  githubUrl: string;
  linkedinUrl: string;
  blogUrl: string;
  resumeUrl: string;
  educationSummary: string;
  siliconHighlight: string;
  interests: string;
}

export interface TerminalData {
  profile: TerminalProfile;
  experience: ExperienceItem[];
  education: EducationItem[];
  contact: ContactLink[];
  projects: TerminalProject[];
  blogPosts: BlogPost[];
}

export interface AchievementMeta {
  id: string;
  name: string;
  desc: string;
  optional?: boolean;
}

export interface TerminalElements {
  panel: HTMLElement;
  toggle: HTMLButtonElement;
  titlebar: HTMLElement | null;
  titleDesktop: HTMLElement | null;
  promptCwd: HTMLElement | null;
  resizeHandle: HTMLElement | null;
  closeBtn: HTMLElement | null;
  minimizeBtn: HTMLElement | null;
  maximizeBtn: HTMLElement | null;
  syncBtn: HTMLElement | null;
  rebootBtn: HTMLElement | null;
  clearBtn: HTMLElement | null;
  output: HTMLElement;
  form: HTMLFormElement;
  input: HTMLInputElement;
  achBadge: HTMLElement | null;
}

export interface TerminalUI {
  el: <K extends keyof HTMLElementTagNameMap>(
    tag: K,
    className?: string,
    text?: string
  ) => HTMLElementTagNameMap[K];
  setAccentStyle: <T extends HTMLElement>(node: T, role?: TextRole) => T;
  makeLink: (label: string, href: string, external?: boolean) => HTMLAnchorElement;
  appendBlock: (node: Node) => void;
  printLine: (text: string, role?: TextRole, extraClass?: string) => void;
  scrollToBottom: () => void;
}
