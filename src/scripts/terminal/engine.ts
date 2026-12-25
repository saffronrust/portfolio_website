/**
 * Interactive BIOS CLI runtime lazy-loaded on first terminal open.
 * Manages POST boot sequence, persistent command history, drag/resize/maximize,
 * mobile `visualViewport` keyboard clamping, route-synced `cwd`, and live theme sync.
 */
import { createAchievementManager, createSoundController } from './achievements';
import { createCommandHandlers } from './commands';
import { applySiteTheme, clearTriedThemes, loadSavedTheme, loadTriedThemes, persistTriedThemes, THEME_NAMES } from './themes';
import type { TerminalData, TerminalElements, TerminalUI, TextRole, ThemeName } from './types';

const HISTORY_KEY = 'zjl-terminal-history';
const MAX_HISTORY = 50;

export interface TerminalHandle {
  isOpen: () => boolean;
  setOpen: (next: boolean, returnFocus?: boolean) => void;
  runCommand: (cmd: string) => void;
  syncCwdFromRoute: () => void;
  syncTheme: (theme: ThemeName) => void;
  unlockAchievement: (id: string) => void;
}

export function initTerminal(els: TerminalElements, data: TerminalData): TerminalHandle {
  const { panel, toggle, output, form, input } = els;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const ui: TerminalUI = {
    el: (tag, className, text) => {
      const node = document.createElement(tag);
      if (className) node.className = className;
      if (typeof text === 'string') node.textContent = text;
      return node;
    },
    setAccentStyle: (node, role: TextRole = 'accent') => {
      if (role === 'accent') node.style.color = 'var(--term-accent)';
      if (role === 'soft') node.style.color = 'var(--term-accent-soft)';
      if (role === 'muted') node.style.color = 'var(--term-muted)';
      if (role === 'text') node.style.color = 'var(--term-text)';
      return node;
    },
    makeLink: (label, href, external = false) => {
      const a = document.createElement('a');
      a.className = 'underline underline-offset-2 transition-opacity hover:opacity-80';
      a.textContent = label;
      a.href = href;
      if (external) {
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
      }
      a.style.color = 'var(--term-accent-soft)';
      return a;
    },
    scrollToBottom: () => {
      output.scrollTop = output.scrollHeight;
    },
    appendBlock: (node) => {
      output.appendChild(node);
      output.scrollTop = output.scrollHeight;
    },
    printLine: (text, role: TextRole = 'text', extraClass = '') => {
      const p = document.createElement('p');
      p.className = `whitespace-pre-wrap break-words ${extraClass}`.trim();
      p.textContent = text;
      ui.setAccentStyle(p, role);
      output.appendChild(p);
      output.scrollTop = output.scrollHeight;
    },
  };

  let currentTheme: ThemeName = loadSavedTheme();
  panel.setAttribute('data-term-theme', currentTheme);
  let themesTried = loadTriedThemes();

  const initialSite = document.documentElement.getAttribute('data-site-theme');
  if (els.syncBtn && initialSite && THEME_NAMES.includes(initialSite as ThemeName)) {
    els.syncBtn.textContent = `Site: ${initialSite}`;
  }

  const sound = createSoundController();
  const achievements = createAchievementManager(panel, toggle, els.achBadge, ui, sound, reducedMotion, () => {
    themesTried = clearTriedThemes(currentTheme);
  });

  const recordThemeTried = (themeName: ThemeName) => {
    themesTried.add(themeName);
    persistTriedThemes(themesTried);
    if (THEME_NAMES.every((t) => themesTried.has(t))) {
      achievements.unlock('rainbow_chaser');
    }
  };

  let cwd = '~';
  let hasBooted = false;
  let isPanicking = false;
  let bootTimers: ReturnType<typeof setTimeout>[] = [];
  let panicTimers: ReturnType<typeof setTimeout>[] = [];
  let pendingBootLines: Array<{ prefix: string; text: string; role: TextRole }> = [];

  let history: string[] = [];
  let historyIndex = -1;
  let draftInput = '';
  try {
    const savedHist = JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]');
    if (Array.isArray(savedHist)) {
      history = savedHist.filter((item): item is string => typeof item === 'string' && item.trim().length > 0).slice(-MAX_HISTORY);
    }
  } catch {}
  const saveHistory = () => {
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(history.slice(-MAX_HISTORY)));
    } catch {}
  };

  const updateCwdUI = () => {
    if (els.promptCwd) els.promptCwd.textContent = `:${cwd}$`;
    if (els.titleDesktop) els.titleDesktop.textContent = `zjl@amd-sg:${cwd} — bios-cli`;
  };

  const printPromptEcho = (cmd: string) => {
    const line = ui.el('div', 'break-words');
    line.appendChild(ui.setAccentStyle(ui.el('span', '', 'zjl@amd-sg'), 'accent'));
    line.appendChild(ui.setAccentStyle(ui.el('span', '', `:${cwd}$ `), 'muted'));
    line.appendChild(ui.setAccentStyle(ui.el('span', 'font-medium', cmd), 'text'));
    ui.appendBlock(line);
  };

  const cancelBootTimers = () => {
    bootTimers.forEach(clearTimeout);
    bootTimers = [];
  };
  const cancelPanicTimers = () => {
    panicTimers.forEach(clearTimeout);
    panicTimers = [];
    isPanicking = false;
  };
  const clearOutput = () => {
    cancelBootTimers();
    cancelPanicTimers();
    pendingBootLines = [];
    output.textContent = '';
  };

  const renderBootLine = (entry: { prefix: string; text: string; role: TextRole }) => {
    const p = ui.el('p', 'break-words text-[11px] leading-snug');
    p.appendChild(ui.setAccentStyle(ui.el('span', 'font-semibold', entry.prefix), 'accent'));
    p.appendChild(ui.setAccentStyle(ui.el('span', '', entry.text), entry.role));
    ui.appendBlock(p);
  };

  const flushBootLines = () => {
    if (!pendingBootLines.length) return;
    cancelBootTimers();
    while (pendingBootLines.length > 0) {
      const next = pendingBootLines.shift();
      if (next) renderBootLine(next);
    }
  };

  const runBootSequence = () => {
    cancelBootTimers();
    cancelPanicTimers();
    pendingBootLines = [];
    output.textContent = '';
    sound.postBeep();

    const lines: Array<{ prefix: string; text: string; role: TextRole }> = [
      { prefix: 'ZJL-BIOS v26.12 ', text: '(C) 2026 CLI Shell', role: 'text' },
      { prefix: 'VFS : ', text: `Mounted /home/zjl (about.txt, ${data.projects.length} projects/, ${data.blogPosts.length} blog/)`, role: 'muted' },
      { prefix: 'CLI : ', text: "Ready. Try 'help', 'wafer', 'blog', or 'theme gold --global'.", role: 'soft' },
    ];

    if (reducedMotion) {
      lines.forEach(renderBootLine);
      return;
    }

    pendingBootLines = lines.slice();
    pendingBootLines.forEach((_entry, idx) => {
      const timer = setTimeout(() => {
        const next = pendingBootLines.shift();
        if (next) renderBootLine(next);
      }, idx * 85);
      bootTimers.push(timer);
    });
  };

  const isOpen = () => panel.getAttribute('data-open') === 'true';

  const setOpen = (next: boolean, returnFocus = false) => {
    panel.setAttribute('data-open', next ? 'true' : 'false');
    panel.setAttribute('aria-hidden', next ? 'false' : 'true');
    toggle.setAttribute('aria-expanded', next ? 'true' : 'false');
    if (next) {
      panel.removeAttribute('inert');
      syncMobileViewport();
      if (!hasBooted) {
        hasBooted = true;
        runBootSequence();
      }
      setTimeout(() => input.focus(), 40);
    } else {
      panel.setAttribute('inert', '');
      if (returnFocus) toggle.focus();
    }
  };

  const runCommand = (rawInput: string) => {
    const trimmed = rawInput.trim();
    if (!trimmed || isPanicking) return;
    flushBootLines();
    printPromptEcho(trimmed);

    if (history[history.length - 1] !== trimmed) {
      history.push(trimmed);
      if (history.length > MAX_HISTORY) history = history.slice(-MAX_HISTORY);
      saveHistory();
    }
    historyIndex = -1;
    draftInput = '';

    const spaceIdx = trimmed.indexOf(' ');
    const cmd = (spaceIdx === -1 ? trimmed : trimmed.slice(0, spaceIdx)).toLowerCase();
    const arg = spaceIdx === -1 ? '' : trimmed.slice(spaceIdx + 1).trim();
    handlers.dispatch(cmd, arg);
  };

  const handlers = createCommandHandlers({
    data,
    els,
    ui,
    achievements,
    sound,
    getCwd: () => cwd,
    setCwd: (next) => {
      cwd = next;
      updateCwdUI();
    },
    getTheme: () => currentTheme,
    setTheme: (next) => {
      currentTheme = next;
    },
    recordThemeTried,
    setOpen,
    clearOutput,
    reboot: runBootSequence,
    startPanic: (renderPanic) => {
      cancelBootTimers();
      cancelPanicTimers();
      isPanicking = true;
      renderPanic();
      const rebootTimer = setTimeout(() => {
        isPanicking = false;
        cwd = '~';
        updateCwdUI();
        runBootSequence();
        achievements.unlock('kernel_panic');
      }, 2200);
      panicTimers.push(rebootTimer);
    },
    runCommand,
  });

  const handleTab = () => {
    const value = input.value;
    const result = handlers.getAutocompleteCandidates(value);
    if (result.matches.length === 0) return;
    if (result.matches.length === 1) {
      input.value = result.mode === 'cmd' ? `${result.matches[0]} ` : `${result.cmd} ${result.matches[0]}`;
      return;
    }
    let prefix = result.matches[0];
    for (const m of result.matches.slice(1)) {
      while (!m.toLowerCase().startsWith(prefix.toLowerCase()) && prefix.length > 0) {
        prefix = prefix.slice(0, -1);
      }
    }
    const nextVal = result.mode === 'cmd' ? prefix : `${result.cmd} ${prefix}`;
    if (nextVal.length > value.length) input.value = nextVal;
    ui.printLine(result.matches.join('   '), 'muted', 'text-[11px]');
  };

  // Wire controls
  toggle.addEventListener('click', () => setOpen(!isOpen(), false));
  els.closeBtn?.addEventListener('click', () => setOpen(false, true));
  els.minimizeBtn?.addEventListener('click', () => setOpen(false, true));

  let isMaximized = false;
  let savedRect: Record<string, string> | null = null;
  els.maximizeBtn?.addEventListener('click', () => {
    isMaximized = !isMaximized;
    panel.setAttribute('data-maximized', isMaximized ? 'true' : 'false');
    els.maximizeBtn?.setAttribute('aria-pressed', isMaximized ? 'true' : 'false');
    if (isMaximized) {
      savedRect = {
        left: panel.style.left,
        top: panel.style.top,
        right: panel.style.right,
        bottom: panel.style.bottom,
        width: panel.style.width,
        height: panel.style.height,
      };
      output.style.maxHeight = 'none';
    } else {
      if (savedRect) Object.assign(panel.style, savedRect);
      if (!panel.style.height) output.style.maxHeight = '';
    }
    input.focus();
  });

  if (els.titlebar) {
    const titlebar = els.titlebar;
    let dragging = false;
    let startX = 0;
    let startY = 0;
    let originLeft = 0;
    let originTop = 0;

    titlebar.addEventListener('pointerdown', (event) => {
      if (window.innerWidth < 640 || isMaximized) return;
      if ((event.target as HTMLElement | null)?.closest('button')) return;
      const rect = panel.getBoundingClientRect();
      dragging = true;
      startX = event.clientX;
      startY = event.clientY;
      originLeft = rect.left;
      originTop = rect.top;
      panel.style.left = `${rect.left}px`;
      panel.style.top = `${rect.top}px`;
      panel.style.right = 'auto';
      panel.style.bottom = 'auto';
      panel.style.width = `${rect.width}px`;
      panel.setAttribute('data-dragging', 'true');
      titlebar.setPointerCapture(event.pointerId);
    });
    titlebar.addEventListener('pointermove', (event) => {
      if (!dragging) return;
      const maxLeft = Math.max(8, window.innerWidth - panel.offsetWidth - 8);
      const maxTop = Math.max(8, window.innerHeight - panel.offsetHeight - 8);
      panel.style.left = `${Math.min(maxLeft, Math.max(8, originLeft + (event.clientX - startX)))}px`;
      panel.style.top = `${Math.min(maxTop, Math.max(8, originTop + (event.clientY - startY)))}px`;
    });
    const stopDrag = () => {
      if (!dragging) return;
      dragging = false;
      panel.removeAttribute('data-dragging');
    };
    titlebar.addEventListener('pointerup', stopDrag);
    titlebar.addEventListener('pointercancel', stopDrag);
  }

  if (els.resizeHandle) {
    const handle = els.resizeHandle;
    let resizing = false;
    let startX = 0;
    let startY = 0;
    let startW = 0;
    let startH = 0;
    let rightEdge = 0;
    let bottomEdge = 0;

    handle.addEventListener('pointerdown', (event) => {
      if (window.innerWidth < 640 || isMaximized) return;
      event.preventDefault();
      const rect = panel.getBoundingClientRect();
      resizing = true;
      startX = event.clientX;
      startY = event.clientY;
      startW = rect.width;
      startH = rect.height;
      rightEdge = rect.right;
      bottomEdge = rect.bottom;
      panel.style.left = `${rect.left}px`;
      panel.style.top = `${rect.top}px`;
      panel.style.right = 'auto';
      panel.style.bottom = 'auto';
      panel.style.maxWidth = 'none';
      panel.style.maxHeight = 'none';
      output.style.maxHeight = 'none';
      panel.setAttribute('data-resizing', 'true');
      handle.setPointerCapture(event.pointerId);
    });
    handle.addEventListener('pointermove', (event) => {
      if (!resizing) return;
      const nextW = Math.min(rightEdge - 8, Math.max(340, startW + (startX - event.clientX)));
      const nextH = Math.min(bottomEdge - 8, Math.max(260, startH + (startY - event.clientY)));
      panel.style.width = `${nextW}px`;
      panel.style.height = `${nextH}px`;
      panel.style.left = `${rightEdge - nextW}px`;
      panel.style.top = `${bottomEdge - nextH}px`;
    });
    const stopResize = () => {
      if (!resizing) return;
      resizing = false;
      panel.removeAttribute('data-resizing');
    };
    handle.addEventListener('pointerup', stopResize);
    handle.addEventListener('pointercancel', stopResize);
  }

  els.syncBtn?.addEventListener('click', () => {
    const activeGlobal = document.documentElement.getAttribute('data-site-theme') || 'red';
    if (activeGlobal === currentTheme && currentTheme !== 'red') {
      applySiteTheme('red', els.syncBtn);
      ui.printLine("Global site theme reset to 'red'.", 'accent');
    } else {
      applySiteTheme(currentTheme, els.syncBtn);
      ui.printLine(`Synced '${currentTheme}' theme across the entire site.`, 'accent');
      if (currentTheme !== 'red') achievements.unlock('global_ricer');
    }
    input.focus();
  });

  els.rebootBtn?.addEventListener('click', () => {
    runBootSequence();
    input.focus();
  });
  els.clearBtn?.addEventListener('click', () => {
    clearOutput();
    input.focus();
  });

  panel.querySelectorAll('[data-quick-cmd]').forEach((chip) => {
    chip.addEventListener('click', () => {
      const cmd = chip.getAttribute('data-quick-cmd');
      if (!cmd) return;
      runCommand(cmd);
      input.focus();
    });
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const val = input.value;
    input.value = '';
    runCommand(val);
  });

  input.addEventListener('keydown', (event) => {
    if (event.ctrlKey && !event.metaKey && !event.altKey && event.key.toLowerCase() === 'l') {
      event.preventDefault();
      clearOutput();
      return;
    }
    if (event.ctrlKey && !event.metaKey && !event.altKey && event.key.toLowerCase() === 'c') {
      event.preventDefault();
      cancelBootTimers();
      cancelPanicTimers();
      printPromptEcho(`${input.value}^C`);
      input.value = '';
      draftInput = '';
      historyIndex = -1;
      return;
    }
    if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) sound.tick();
    if (event.key === 'Tab') {
      event.preventDefault();
      handleTab();
      return;
    }
    if (event.key === 'ArrowUp') {
      if (!history.length) return;
      event.preventDefault();
      if (historyIndex === -1) {
        draftInput = input.value;
        historyIndex = history.length - 1;
      } else if (historyIndex > 0) {
        historyIndex -= 1;
      }
      input.value = history[historyIndex];
      return;
    }
    if (event.key === 'ArrowDown') {
      if (historyIndex === -1) return;
      event.preventDefault();
      if (historyIndex < history.length - 1) {
        historyIndex += 1;
        input.value = history[historyIndex];
      } else {
        historyIndex = -1;
        input.value = draftInput;
      }
    }
  });

  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && isOpen()) {
      event.preventDefault();
      setOpen(false, true);
      return;
    }
    if ((event.ctrlKey || event.metaKey) && !event.altKey && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      setOpen(!isOpen(), isOpen());
      return;
    }
    if (event.ctrlKey && !event.metaKey && !event.altKey && event.key === '`') {
      event.preventDefault();
      setOpen(!isOpen(), isOpen());
      return;
    }
    if (event.key === '/' && !event.ctrlKey && !event.metaKey && !event.altKey && !isOpen()) {
      const active = document.activeElement as HTMLElement | null;
      const tag = active ? active.tagName.toLowerCase() : '';
      const isEditable = tag === 'input' || tag === 'textarea' || tag === 'select' || Boolean(active?.isContentEditable);
      if (!isEditable) {
        event.preventDefault();
        setOpen(true, false);
      }
    }
  });

  // Mobile keyboard-safe viewport clamp
  const syncCwdFromRoute = () => {
    const path = window.location.pathname.replace(/\/+$/, '') || '/';
    cwd = path.startsWith('/projects') ? '~/projects' : '~';
    updateCwdUI();
  };
  syncCwdFromRoute();

  const syncMobileViewport = () => {
    if (!isOpen()) return;
    if (!window.visualViewport || window.innerWidth >= 640) {
      if (panel.dataset.mobileClamped === 'true') {
        panel.style.maxHeight = '';
        panel.style.bottom = '';
        delete panel.dataset.mobileClamped;
      }
      return;
    }
    if (panel.getAttribute('data-maximized') === 'true') return;
    const vv = window.visualViewport;
    const keyboardOffset = Math.max(0, window.innerHeight - vv.height - vv.offsetTop);
    panel.style.bottom = `${keyboardOffset > 40 ? keyboardOffset + 8 : 64}px`;
    panel.style.maxHeight = `${Math.max(180, Math.floor(vv.height - (keyboardOffset > 40 ? 20 : 84)))}px`;
    panel.dataset.mobileClamped = 'true';
  };
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', syncMobileViewport);
    window.visualViewport.addEventListener('scroll', syncMobileViewport);
  }
  window.addEventListener('resize', syncMobileViewport);

  const syncTheme = (themeName: ThemeName) => {
    currentTheme = themeName;
    panel.setAttribute('data-term-theme', themeName);
    if (els.syncBtn) els.syncBtn.textContent = `Site: ${themeName}`;
    recordThemeTried(themeName);
  };

  return {
    isOpen,
    setOpen,
    runCommand: (cmd: string) => runCommand(cmd),
    syncCwdFromRoute,
    syncTheme,
    unlockAchievement: (id: string) => achievements.unlock(id),
  };
}
