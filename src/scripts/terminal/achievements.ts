/**
 * Terminal achievement registry, synthesized Web Audio chiptune controller,
 * and tiered unlock FX (`milestone`, `grand`, and sequential `platinum`).
 * Progress persists in `localStorage`; optional achievements (e.g. `lost_in_memory`)
 * are excluded from the required `x/20` count and Platinum trigger.
 */
import type { AchievementMeta, AchievementTier, TerminalUI } from './types';

export const ACH_KEY = 'zjl-terminal-achievements';
export const PLATINUM_KEY = 'zjl-terminal-platinum';
export const SOUND_KEY = 'zjl-terminal-sound';

export const ACHIEVEMENTS: AchievementMeta[] = [
  { id: 'explorer', name: 'Filesystem Explorer', desc: 'Use cd, pwd, or tree to navigate the virtual shell' },
  { id: 'yield_eng', name: 'Yield Engineer', desc: 'Inspect the silicon wafer map' },
  { id: 'wafer_tweaker', name: 'Bin Flipper', desc: 'Toggle a die bin on the wafer map' },
  { id: 'golden_wafer', name: 'Golden Wafer', desc: 'Achieve 100.0% yield on the silicon wafer map' },
  { id: 'brick_layer', name: 'Brick Layer', desc: 'Achieve 0.0% yield on the wafer map — congrats, you invented a coaster' },
  { id: 'chip_master', name: 'Chip Master', desc: 'Complete Yield Engineer, Bin Flipper, Golden Wafer, and Brick Layer' },
  { id: 'w_gaming', name: 'W Gaming', desc: 'Discover the Paper Rex easter egg' },
  { id: 'ado_fan', name: 'Gyaru Certified', desc: 'Discover the Ado easter egg' },
  { id: 'zzz_main', name: 'Proxy', desc: 'Discover the ZZZ easter egg' },
  { id: 'true_fan', name: 'True Fan', desc: 'Unlock the PRX, Ado, and ZZZ triple-egg combo' },
  { id: 'amd_bull', name: 'Diamond Hands', desc: 'Check the AMD target stock price' },
  { id: 'global_ricer', name: 'Full Stack Ricer', desc: 'Sync a theme across the entire site' },
  { id: 'rainbow_chaser', name: 'Rainbow Chaser', desc: 'Try all 5 themes (red, gold, ado, zzz, prx)' },
  { id: 'deep_reader', name: 'Deep Reader', desc: 'Scroll all the way to the bottom of the page' },
  { id: 'hiring_manager', name: 'Hiring Manager', desc: 'Open View Full Résumé (/resume.pdf)' },
  { id: 'curious_reader', name: 'Curious Reader', desc: 'Click an article link to saffronrust.blog' },
  { id: 'networker', name: 'Networker', desc: 'Click a GitHub or LinkedIn profile link' },
  { id: 'audiophile', name: 'BIOS Chiptune', desc: 'Enable synthesized terminal sound effects' },
  { id: 'typo_king', name: 'Fat Fingers', desc: 'Trigger a typo suggestion' },
  { id: 'kernel_panic', name: 'Oops', desc: 'Survive rm -rf / and a full BIOS reboot' },
  { id: 'lost_in_memory', name: 'Lost in Memory', desc: 'Find the BIOS 404 (ERR_0x404) page', optional: true },
];

export const REQUIRED_ACHIEVEMENTS = ACHIEVEMENTS.filter((a) => !a.optional);

export const GRAND_ACHIEVEMENTS = new Set<string>([
  'chip_master',
  'true_fan',
  'rainbow_chaser',
  'kernel_panic',
  'lost_in_memory',
]);

export function getAchievementTier(id: string): AchievementTier {
  return GRAND_ACHIEVEMENTS.has(id) ? 'grand' : 'milestone';
}

export interface SoundController {
  isEnabled: () => boolean;
  setEnabled: (next: boolean) => void;
  tick: () => void;
  postBeep: () => void;
  error: () => void;
  panic: () => void;
  unlock: (tier?: AchievementTier) => void;
}

export function createSoundController(): SoundController {
  let soundEnabled = false;
  let audioCtx: AudioContext | null = null;
  try {
    soundEnabled = localStorage.getItem(SOUND_KEY) === 'on';
  } catch {}

  const getAudioCtx = (): AudioContext | null => {
    if (!soundEnabled) return null;
    try {
      if (!audioCtx) {
        const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!Ctx) return null;
        audioCtx = new Ctx();
      }
      if (audioCtx.state === 'suspended') {
        audioCtx.resume().catch(() => {});
      }
      return audioCtx;
    } catch {
      return null;
    }
  };

  const playTone = (freq: number, duration: number, type: OscillatorType = 'square', gainVal = 0.028, delay = 0) => {
    const ctx = getAudioCtx();
    if (!ctx) return;
    try {
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(gainVal, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.01);
    } catch {}
  };

  return {
    isEnabled: () => soundEnabled,
    setEnabled: (next: boolean) => {
      soundEnabled = next;
      try {
        localStorage.setItem(SOUND_KEY, next ? 'on' : 'off');
      } catch {}
    },
    tick: () => playTone(520 + Math.random() * 90, 0.025, 'triangle', 0.014),
    postBeep: () => playTone(880, 0.11, 'square', 0.025),
    error: () => playTone(190, 0.14, 'sawtooth', 0.022),
    panic: () => {
      playTone(440, 0.12, 'sawtooth', 0.028, 0);
      playTone(311, 0.12, 'sawtooth', 0.028, 0.12);
      playTone(220, 0.25, 'sawtooth', 0.03, 0.24);
    },
    unlock: (tier: AchievementTier = 'milestone') => {
      if (tier === 'platinum') {
        playTone(523.25, 0.11, 'triangle', 0.032, 0);
        playTone(659.25, 0.11, 'triangle', 0.032, 0.08);
        playTone(783.99, 0.12, 'triangle', 0.032, 0.16);
        playTone(1046.5, 0.14, 'triangle', 0.034, 0.24);
        playTone(1174.66, 0.14, 'triangle', 0.032, 0.34);
        playTone(1318.5, 0.16, 'triangle', 0.034, 0.44);
        playTone(1567.98, 0.42, 'triangle', 0.034, 0.54);
        return;
      }
      if (tier === 'grand') {
        playTone(523.25, 0.1, 'triangle', 0.03, 0);
        playTone(659.25, 0.1, 'triangle', 0.03, 0.08);
        playTone(783.99, 0.12, 'triangle', 0.03, 0.16);
        playTone(1046.5, 0.24, 'triangle', 0.03, 0.25);
        return;
      }
      playTone(587.33, 0.09, 'triangle', 0.028, 0);
      playTone(783.99, 0.1, 'triangle', 0.028, 0.08);
      playTone(1174.66, 0.18, 'triangle', 0.028, 0.16);
    },
  };
}

export interface AchievementManager {
  unlocked: Set<string>;
  coreUnlockedCount: () => number;
  allRequiredUnlocked: () => boolean;
  updateBadge: () => void;
  unlock: (id: string) => void;
  cmdAchievements: (rawArg: string) => void;
  cmdSound: (rawArg: string) => void;
}

export function createAchievementManager(
  panel: HTMLElement,
  toggle: HTMLElement,
  achBadge: HTMLElement | null,
  ui: TerminalUI,
  sound: SoundController,
  reducedMotion: boolean,
  onResetThemes: () => void
): AchievementManager {
  const { el, setAccentStyle, appendBlock, printLine } = ui;
  const unlocked = new Set<string>();
  let platinumAwarded = false;

  try {
    const savedAch = JSON.parse(localStorage.getItem(ACH_KEY) || '[]');
    if (Array.isArray(savedAch)) {
      savedAch.forEach((id) => {
        if (ACHIEVEMENTS.some((a) => a.id === id)) unlocked.add(id);
      });
    }
  } catch {}

  try {
    platinumAwarded = localStorage.getItem(PLATINUM_KEY) === 'true';
  } catch {}

  const coreUnlockedCount = () => REQUIRED_ACHIEVEMENTS.filter((a) => unlocked.has(a.id)).length;
  const allRequiredUnlocked = () => coreUnlockedCount() === REQUIRED_ACHIEVEMENTS.length;

  const updateBadge = () => {
    if (!achBadge) return;
    achBadge.textContent = `🏆 ${coreUnlockedCount()}/${REQUIRED_ACHIEVEMENTS.length}`;
    if (allRequiredUnlocked()) {
      achBadge.style.color = '#facc15';
      achBadge.style.borderColor = 'rgba(250, 204, 21, 0.55)';
    } else if (unlocked.size > 0) {
      achBadge.style.color = 'var(--site-accent-soft, #fca5a5)';
      achBadge.style.borderColor = 'var(--site-accent-border, rgba(239, 68, 68, 0.35))';
    } else {
      achBadge.style.color = '';
      achBadge.style.borderColor = '';
    }
  };
  updateBadge();

  const save = () => {
    try {
      localStorage.setItem(ACH_KEY, JSON.stringify(Array.from(unlocked)));
    } catch {}
    updateBadge();
  };

  const spawnSparks = (
    originX: number,
    originY: number,
    count: number,
    palette: string[],
    spreadMin: number,
    spreadMax: number,
    baseDelay = 0
  ) => {
    if (reducedMotion) return;
    for (let i = 0; i < count; i++) {
      const spark = el('span', 'ach-spark');
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
      const dist = spreadMin + Math.random() * (spreadMax - spreadMin);
      const dx = Math.cos(angle) * dist;
      const dy = Math.sin(angle) * dist;
      const size = 4 + Math.random() * 5;
      spark.style.left = `${originX}px`;
      spark.style.top = `${originY}px`;
      spark.style.width = `${size}px`;
      spark.style.height = `${size * (Math.random() > 0.5 ? 1.8 : 1)}px`;
      spark.style.setProperty('--dx', `${dx.toFixed(1)}px`);
      spark.style.setProperty('--dy', `${dy.toFixed(1)}px`);
      spark.style.setProperty('--rot', `${Math.round((Math.random() - 0.5) * 540)}deg`);
      spark.style.setProperty('--dur', `${650 + Math.round(Math.random() * 480)}ms`);
      spark.style.setProperty('--delay', `${baseDelay + Math.round(Math.random() * 140)}ms`);
      spark.style.setProperty('--ach-accent', palette[i % palette.length]);
      document.body.appendChild(spark);
      setTimeout(() => spark.remove(), 1400 + baseDelay);
    }
  };

  const spawnRing = (originX: number, originY: number, color: string, delay = 0) => {
    if (reducedMotion) return;
    setTimeout(() => {
      const ring = el('span', 'ach-ring');
      ring.style.left = `${originX}px`;
      ring.style.top = `${originY}px`;
      ring.style.setProperty('--ach-accent', color);
      document.body.appendChild(ring);
      setTimeout(() => ring.remove(), 820);
    }, delay);
  };

  const triggerFx = (meta: { name: string; desc: string }, count: number, total: number, tier: AchievementTier) => {
    const styles = getComputedStyle(panel);
    const accent = styles.getPropertyValue('--term-accent').trim() || '#ef4444';
    const soft = styles.getPropertyValue('--term-accent-soft').trim() || '#fca5a5';
    const border = styles.getPropertyValue('--term-accent-border').trim() || 'rgba(239, 68, 68, 0.5)';
    const glow = styles.getPropertyValue('--term-glow').trim() || 'rgba(239, 68, 68, 0.25)';

    panel.removeAttribute('data-ach-flash');
    void panel.offsetWidth;
    panel.setAttribute('data-ach-flash', tier);
    setTimeout(() => {
      if (panel.getAttribute('data-ach-flash') === tier) {
        panel.removeAttribute('data-ach-flash');
      }
    }, tier === 'platinum' ? 1500 : 1050);

    toggle.removeAttribute('data-ach-pulse');
    void toggle.offsetWidth;
    toggle.setAttribute('data-ach-pulse', 'true');
    setTimeout(() => toggle.removeAttribute('data-ach-pulse'), 1500);

    const palette =
      tier === 'platinum'
        ? [accent, soft, '#fafafa', '#facc15', '#38bdf8']
        : tier === 'grand'
          ? [accent, soft, '#fafafa', '#facc15']
          : [accent, soft, '#fafafa'];

    if (tier === 'grand' || tier === 'platinum') {
      if (!reducedMotion) {
        const flash = el('div', 'ach-screen-flash');
        flash.setAttribute('data-tier', tier);
        flash.style.setProperty('--ach-glow', glow);
        document.body.appendChild(flash);
        setTimeout(() => flash.remove(), tier === 'platinum' ? 1700 : 980);
      }

      const banner = el(
        'div',
        tier === 'platinum'
          ? 'ach-grand-banner px-6 py-4 text-center font-mono max-w-[94vw] sm:min-w-[28rem]'
          : 'ach-grand-banner px-5 py-3.5 text-center font-mono max-w-[92vw] sm:min-w-[24rem]'
      );
      banner.setAttribute('data-tier', tier);
      banner.style.setProperty('--ach-border', border);
      banner.style.setProperty('--ach-glow', glow);
      banner.style.setProperty('--ach-accent', accent);

      const kicker = el(
        'p',
        tier === 'platinum'
          ? 'text-[11px] font-bold uppercase tracking-[0.22em]'
          : 'text-[10px] font-bold uppercase tracking-[0.2em]',
        tier === 'platinum'
          ? `★ PLATINUM UNLOCKED // ${count}/${total} COMPLETE ★`
          : `✦ GRAND ACHIEVEMENT · ${count}/${total} ✦`
      );
      kicker.style.color = tier === 'platinum' ? '#facc15' : accent;

      const nameRow = el(
        'p',
        tier === 'platinum'
          ? 'mt-1.5 flex items-center justify-center gap-2.5 text-base sm:text-xl font-extrabold'
          : 'mt-1 flex items-center justify-center gap-2 text-sm sm:text-base font-bold'
      );
      const icon = el('span', 'ach-badge-icon inline-block', tier === 'platinum' ? '🏆' : '✦');
      const nameText = el('span', '', meta.name);
      nameText.style.color = tier === 'platinum' ? '#fafafa' : soft;
      nameRow.appendChild(icon);
      nameRow.appendChild(nameText);

      const descRow = el('p', tier === 'platinum' ? 'mt-1 text-xs text-zinc-200' : 'mt-0.5 text-[11px] text-zinc-300', meta.desc);
      banner.appendChild(kicker);
      banner.appendChild(nameRow);
      banner.appendChild(descRow);
      document.body.appendChild(banner);
      setTimeout(() => banner.remove(), tier === 'platinum' ? 5600 : 4350);

      const cx = window.innerWidth / 2;
      const cy = 68;
      spawnRing(cx, cy, tier === 'platinum' ? '#facc15' : accent, 40);
      spawnRing(cx, cy, soft, 180);
      spawnSparks(cx, cy, tier === 'platinum' ? 42 : 24, palette, 75, tier === 'platinum' ? 280 : 185, 40);
      if (tier === 'platinum') {
        spawnRing(cx, cy, '#38bdf8', 320);
        spawnSparks(Math.max(70, cx - 220), cy + 28, 22, palette, 60, 190, 220);
        spawnSparks(Math.min(window.innerWidth - 70, cx + 220), cy + 28, 22, palette, 60, 190, 280);
        spawnSparks(Math.max(90, cx - 120), cy + 120, 18, palette, 50, 175, 520);
        spawnSparks(Math.min(window.innerWidth - 90, cx + 120), cy + 120, 18, palette, 50, 175, 600);
        spawnRing(Math.max(80, cx - 200), cy + 32, '#e879f9', 480);
        spawnRing(Math.min(window.innerWidth - 80, cx + 200), cy + 32, '#facc15', 560);
      }
      return;
    }

    const stack =
      document.getElementById('ach-toast-stack') ||
      (() => {
        const s = el(
          'div',
          'fixed top-4 right-4 z-[68] flex flex-col items-end gap-2 pointer-events-none max-w-[min(22rem,calc(100vw-2rem))]'
        );
        s.id = 'ach-toast-stack';
        document.body.appendChild(s);
        return s;
      })();

    const toast = el('div', 'ach-floating-toast w-full px-3.5 py-2.5 font-mono');
    toast.setAttribute('data-tier', tier);
    toast.style.setProperty('--ach-border', border);
    toast.style.setProperty('--ach-glow', glow);

    const topRow = el('div', 'flex items-center justify-between gap-3');
    const label = el('span', 'text-[10px] font-bold uppercase tracking-wider', '✦ Achievement Unlocked');
    label.style.color = accent;
    const counter = el('span', 'text-[10px] font-semibold', `${count}/${total}`);
    counter.style.color = soft;
    topRow.appendChild(label);
    topRow.appendChild(counter);

    const mainRow = el('div', 'mt-1 flex items-center gap-2');
    const badge = el('span', 'ach-badge-icon shrink-0 text-sm', '◆');
    badge.style.color = accent;
    const textWrap = el('div', 'min-w-0');
    const nameEl = el('p', 'text-xs font-semibold truncate', meta.name);
    nameEl.style.color = '#f4f4f5';
    const descEl = el('p', 'text-[10px] text-zinc-400 truncate', meta.desc);
    textWrap.appendChild(nameEl);
    textWrap.appendChild(descEl);
    mainRow.appendChild(badge);
    mainRow.appendChild(textWrap);

    toast.appendChild(topRow);
    toast.appendChild(mainRow);
    stack.appendChild(toast);

    const rect = toast.getBoundingClientRect();
    const ox = rect.left + 28;
    const oy = rect.top + rect.height / 2;
    spawnRing(ox, oy, accent, 80);
    spawnSparks(ox, oy, 14, palette, 38, 105, 80);
    setTimeout(() => toast.remove(), 3700);
  };

  const unlock = (id: string) => {
    if (unlocked.has(id)) return;
    const meta = ACHIEVEMENTS.find((a) => a.id === id);
    if (!meta) return;
    unlocked.add(id);
    save();
    const tier = getAchievementTier(id);
    sound.unlock(tier);

    const toast = el(
      'div',
      'ach-inline-toast rounded border px-2.5 py-1.5 text-[10px] sm:text-[11px] flex flex-wrap items-center justify-between gap-2'
    );
    toast.setAttribute('data-tier', tier);
    toast.style.borderColor = 'var(--term-accent-border)';
    toast.style.backgroundColor = 'var(--term-accent-bg)';
    const left = el('span', '');
    const tag = tier === 'grand' ? '[GRAND UNLOCK] ' : '[ACHIEVEMENT] ';
    left.appendChild(setAccentStyle(el('span', 'font-bold tracking-wider', tag), 'accent'));
    left.appendChild(setAccentStyle(el('span', 'font-semibold', meta.name), 'soft'));
    left.appendChild(setAccentStyle(el('span', '', ` — ${meta.desc}`), 'muted'));
    toast.appendChild(left);

    const coreDone = coreUnlockedCount();
    const reqTotal = REQUIRED_ACHIEVEMENTS.length;
    const badgeCountText = meta.optional ? 'BONUS' : `${coreDone}/${reqTotal}`;
    toast.appendChild(setAccentStyle(el('span', 'shrink-0 font-semibold', badgeCountText), 'accent'));
    appendBlock(toast);

    triggerFx(meta, coreDone, reqTotal, tier);

    if (!platinumAwarded && allRequiredUnlocked()) {
      platinumAwarded = true;
      try {
        localStorage.setItem(PLATINUM_KEY, 'true');
      } catch {}
      const reqCount = REQUIRED_ACHIEVEMENTS.length;
      const delayMs = tier === 'grand' ? 4600 : 1400;
      setTimeout(() => {
        if (!allRequiredUnlocked()) return;
        const platMeta = {
          name: 'Platinum Completionist',
          desc: `All ${reqCount}/${reqCount} core achievements unlocked!`,
        };
        sound.unlock('platinum');
        const platToast = el(
          'div',
          'ach-inline-toast rounded border px-2.5 py-1.5 text-[10px] sm:text-[11px] flex flex-wrap items-center justify-between gap-2'
        );
        platToast.setAttribute('data-tier', 'platinum');
        platToast.style.borderColor = 'rgba(250, 204, 21, 0.6)';
        platToast.style.backgroundColor = 'rgba(250, 204, 21, 0.1)';
        const platLeft = el('span', '');
        const platTag = el('span', 'font-bold tracking-wider', '[PLATINUM · ALL UNLOCKED] ');
        platTag.style.color = '#facc15';
        platLeft.appendChild(platTag);
        platLeft.appendChild(setAccentStyle(el('span', 'font-semibold', platMeta.name), 'soft'));
        platLeft.appendChild(setAccentStyle(el('span', '', ` — ${platMeta.desc}`), 'muted'));
        platToast.appendChild(platLeft);
        const platCount = el('span', 'shrink-0 font-semibold', `${reqCount}/${reqCount}`);
        platCount.style.color = '#facc15';
        platToast.appendChild(platCount);
        appendBlock(platToast);
        triggerFx(platMeta, reqCount, reqCount, 'platinum');
      }, delayMs);
    }

    if (
      (id === 'w_gaming' || id === 'ado_fan' || id === 'zzz_main') &&
      unlocked.has('w_gaming') &&
      unlocked.has('ado_fan') &&
      unlocked.has('zzz_main') &&
      !unlocked.has('true_fan')
    ) {
      setTimeout(() => unlock('true_fan'), 650);
    }

    if (
      (id === 'yield_eng' || id === 'wafer_tweaker' || id === 'golden_wafer' || id === 'brick_layer') &&
      unlocked.has('yield_eng') &&
      unlocked.has('wafer_tweaker') &&
      unlocked.has('golden_wafer') &&
      unlocked.has('brick_layer') &&
      !unlocked.has('chip_master')
    ) {
      setTimeout(() => unlock('chip_master'), 650);
    }
  };

  const cmdAchievements = (rawArg: string) => {
    const arg = (rawArg || '').trim().toLowerCase().split(/\s+/)[0] || '';
    if (arg === 'reset') {
      unlocked.clear();
      platinumAwarded = false;
      save();
      onResetThemes();
      try {
        localStorage.removeItem(PLATINUM_KEY);
      } catch {}
      printLine('Achievements and theme progress reset.', 'soft');
      return;
    }

    const wrap = el('div', 'space-y-1.5 text-[11px] sm:text-xs');
    const total = REQUIRED_ACHIEVEMENTS.length;
    const done = coreUnlockedCount();
    const filled = Math.round((done / total) * 12);
    const bar = `${'█'.repeat(filled)}${'░'.repeat(12 - filled)}`;
    wrap.appendChild(setAccentStyle(el('p', 'font-semibold', `=== achievements (${done}/${total}) [${bar}] ===`), 'accent'));

    for (const a of ACHIEVEMENTS) {
      const isDone = unlocked.has(a.id);
      if (a.optional && !isDone) continue;
      const row = el('div', 'flex flex-wrap items-baseline gap-x-2 pl-1');
      row.appendChild(setAccentStyle(el('span', 'font-semibold', a.optional ? '[★]' : isDone ? '[x]' : '[ ]'), isDone ? 'accent' : 'muted'));
      row.appendChild(setAccentStyle(el('span', 'font-semibold', isDone ? a.name : '???'), isDone ? 'soft' : 'muted'));
      const suffix = a.optional ? ' (bonus)' : '';
      row.appendChild(setAccentStyle(el('span', '', isDone ? `— ${a.desc}${suffix}` : `— locked${suffix}`), 'muted'));
      wrap.appendChild(row);
    }

    wrap.appendChild(setAccentStyle(el('p', 'pt-1 text-[10px]', 'Saved locally in your browser. Use "achievements reset" to clear.'), 'muted'));
    appendBlock(wrap);
  };

  const cmdSound = (rawArg: string) => {
    const arg = (rawArg || '').trim().toLowerCase();
    if (!arg || arg === 'status') {
      printLine(`Terminal audio is currently ${sound.isEnabled() ? 'ON' : 'OFF'}. Usage: sound on | sound off | sound test`, 'soft');
      return;
    }
    if (arg === 'on' || arg === 'enable') {
      sound.setEnabled(true);
      sound.postBeep();
      printLine('Synthesized BIOS beep & key clicks ENABLED.', 'accent');
      unlock('audiophile');
      return;
    }
    if (arg === 'off' || arg === 'disable') {
      sound.setEnabled(false);
      printLine('Terminal audio DISABLED.', 'soft');
      return;
    }
    if (arg === 'test') {
      if (!sound.isEnabled()) {
        printLine("Sound is OFF. Run 'sound on' first.", 'soft');
        return;
      }
      sound.unlock('milestone');
      printLine('Played test chime.', 'accent');
      return;
    }
    printLine(`sound: unknown option '${arg}'. Try 'sound on', 'sound off', or 'sound test'.`, 'soft');
  };

  return {
    unlocked,
    coreUnlockedCount,
    allRequiredUnlocked,
    updateBadge,
    unlock,
    cmdAchievements,
    cmdSound,
  };
}
