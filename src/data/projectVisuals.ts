export type ProjectIcon =
  | 'silicon'
  | 'chip'
  | 'sunrise'
  | 'eye'
  | 'alpha'
  | 'net'
  | 'sheet'
  | 'housing'
  | 'verity'
  | 'wave'
  | 'tablet'
  | 'default';

export interface ProjectVisual {
  art: string;
  icon: ProjectIcon;
  badge: string;
}

/** Deterministic 32-bit FNV-like string hash used to pick consistent fallback art. */
export const hashString = (value: string): number => {
  let hash = 0;
  for (let i = 0; i < value.length; i++) {
    hash = (hash * 31 + value.charCodeAt(i)) >>> 0;
  }
  return hash;
};

/**
 * Resolves the mesh gradient class, SVG icon key, and banner badge for a project.
 * `variant: 'card'` keeps the 2x2 die schematic on the homepage spotlight card,
 * while `'archive'` and `'hero'` swap it with the chip icon for visual variety.
 * Unmapped slugs fall back deterministically by hashing the slug.
 */
export function getProjectVisual(
  slug: string,
  category: string,
  iconOverride?: ProjectIcon,
  variant: 'card' | 'archive' | 'hero' = 'card'
): ProjectVisual {
  const s = slug.toLowerCase();
  const c = category.toLowerCase();

  let art = 'art-silicon';
  let icon: ProjectIcon = 'default';
  let badge = category;

  if (s === '2x2-systolic-array') {
    art = 'art-silicon';
    icon = variant === 'card' ? 'silicon' : 'chip';
    badge = 'Tiny Tapeout · GF180nm';
  } else if (s.includes('systolic-array-digit-classifier')) {
    art = 'art-post-2';
    icon = 'silicon';
    badge = 'Host Software & Firmware';
  } else if (s.includes('daybreak')) {
    art = 'art-daybreak';
    icon = 'sunrise';
    badge = 'Final Year Project';
  } else if (s.includes('darksight')) {
    art = 'art-daybreak';
    icon = 'eye';
    badge = 'Final Year Project';
  } else if (s.includes('alpha')) {
    art = 'art-alpha';
    icon = 'alpha';
    badge = 'MCTS + RL';
  } else if (s.includes('fyp-filter') || s.includes('filter')) {
    art = 'art-post-2';
    icon = 'net';
    badge = 'Python Tooling';
  } else if (s.includes('ppclanraidscheduler') || s.includes('raid')) {
    art = 'art-alpha';
    icon = 'sheet';
    badge = 'Discord Bot';
  } else if (s.includes('simplystay') || s.includes('stay')) {
    art = 'art-verity';
    icon = 'housing';
    badge = 'Web Engineering';
  } else if (s.includes('verity')) {
    art = 'art-verity';
    icon = 'verity';
    badge = 'Raid Companion';
  } else if (s.includes('kindle')) {
    art = 'art-post-2';
    icon = 'tablet';
    badge = 'E-Ink · Python';
  } else {
    const arts = ['art-silicon', 'art-daybreak', 'art-alpha', 'art-verity', 'art-post-2'];
    art = arts[hashString(s) % arts.length];
    if (c.includes('web')) icon = 'verity';
    else if (c.includes('silicon') || c.includes('fpga')) icon = 'chip';
    else if (c.includes('ml')) icon = 'sunrise';
  }

  return {
    art,
    icon: iconOverride ?? icon,
    badge,
  };
}
