/**
 * On-demand interactive 11×11 silicon wafer yield map rendered inside the terminal
 * via `wafer`. Supports toggling die bins, live yield recalculation, and unlocking
 * `yield_eng`, `wafer_tweaker`, `golden_wafer` (100%), and `brick_layer` (0%).
 */
import type { TerminalUI } from './types';

const BIN_LABELS: Record<number, string> = {
  1: 'BIN 1 PASS',
  4: 'BIN 4 EDGE_LEAK',
  7: 'BIN 7 VTH_DRIFT',
  9: 'BIN 9 OPEN',
};

interface DieRecord {
  x: number;
  y: number;
  initialBin: number;
  bin: number;
  isEdge: boolean;
  btn: HTMLButtonElement;
}

export function renderWaferMap(
  ui: TerminalUI,
  onTick: () => void,
  onUnlock: (id: string) => void
): void {
  const { el, setAccentStyle, appendBlock } = ui;
  const SIZE = 11;
  const CENTER = 5;
  const MAX_R2 = 28.5;

  const wrap = el('div', 'rounded border border-zinc-800 bg-black/40 p-3 space-y-2.5 text-[11px]');
  const topBar = el('div', 'flex flex-wrap items-center justify-between gap-2');
  topBar.appendChild(setAccentStyle(el('span', 'font-semibold tracking-wide', 'WAFER MAP // LOT #GF180-26F'), 'accent'));
  const yieldReadout = setAccentStyle(el('span', 'font-semibold', ''), 'soft');
  topBar.appendChild(yieldReadout);
  wrap.appendChild(topBar);

  const body = el('div', 'flex flex-col gap-3 sm:flex-row sm:items-center');
  const grid = el('div', 'grid shrink-0 gap-[2px] p-1.5 rounded-full border border-zinc-800/90 bg-zinc-950/80 mx-auto sm:mx-0');
  grid.style.gridTemplateColumns = `repeat(${SIZE}, minmax(0, 1fr))`;
  grid.style.width = '184px';
  grid.style.height = '184px';

  const infoPane = el('div', 'min-w-0 flex-1 space-y-1.5');
  const dieInfo = setAccentStyle(el('p', 'font-semibold', 'Hover or tap a die to inspect'), 'text');
  const dieSub = setAccentStyle(el('p', 'text-[10px]', 'Click any die to toggle PASS ↔ OPEN fail.'), 'muted');
  const legend = el('div', 'flex flex-wrap gap-x-3 gap-y-1 pt-1 text-[10px]');

  const makeLegendItem = (color: string, label: string) => {
    const span = el('span', 'inline-flex items-center gap-1');
    const dot = el('span', 'inline-block h-2 w-2 rounded-[2px]');
    dot.style.backgroundColor = color;
    span.appendChild(dot);
    span.appendChild(setAccentStyle(el('span', '', label), 'muted'));
    return span;
  };
  legend.appendChild(makeLegendItem('var(--term-accent)', 'BIN 1 PASS'));
  legend.appendChild(makeLegendItem('#52525b', 'BIN 4 EDGE'));
  legend.appendChild(makeLegendItem('#27272a', 'BIN 7 VTH'));
  legend.appendChild(makeLegendItem('#7f1d1d', 'BIN 9 OPEN'));

  const controls = el('div', 'flex flex-wrap gap-1.5 pt-1');
  const edgeBtn = el('button', 'term-action-btn rounded px-2 py-0.5 text-[10px]', 'Highlight Edge Ring');
  edgeBtn.type = 'button';
  const resetBtn = el('button', 'term-action-btn rounded px-2 py-0.5 text-[10px]', 'Reset');
  resetBtn.type = 'button';
  controls.appendChild(edgeBtn);
  controls.appendChild(resetBtn);

  infoPane.appendChild(dieInfo);
  infoPane.appendChild(dieSub);
  infoPane.appendChild(legend);
  infoPane.appendChild(controls);

  const dies: DieRecord[] = [];
  let edgeHighlighted = false;

  const defaultBinFor = (x: number, y: number): number => {
    const dist = Math.hypot(x - CENTER, y - CENTER);
    const hash = (x * 37 + y * 17 + 13) % 19;
    if (dist > 4.45 && hash % 2 === 0) return 4;
    if (dist > 4.2 && hash === 7) return 9;
    if (x >= 7 && y <= 2 && hash % 3 === 0) return 4;
    if (hash === 11) return 7;
    if (x === 3 && y === 6) return 9;
    return 1;
  };

  const updateYield = () => {
    const total = dies.length;
    const pass = dies.filter((d) => d.bin === 1).length;
    const pct = ((pass / total) * 100).toFixed(1);
    yieldReadout.textContent = `Yield: ${pass}/${total} (${pct}%)`;
    if (total > 0 && pass === total) {
      onUnlock('golden_wafer');
    } else if (total > 0 && pass === 0) {
      onUnlock('brick_layer');
    }
  };

  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      const dx = x - CENTER;
      const dy = y - CENTER;
      const r2 = dx * dx + dy * dy;
      if (r2 > MAX_R2) {
        grid.appendChild(el('span', ''));
        continue;
      }
      const initialBin = defaultBinFor(x, y);
      const isEdge = Math.sqrt(r2) > 4.25;
      const btn = el('button', 'wafer-die');
      btn.type = 'button';
      btn.setAttribute('data-bin', String(initialBin));
      btn.setAttribute('aria-label', `Die (${x}, ${y}) ${BIN_LABELS[initialBin]}`);

      const record: DieRecord = { x, y, initialBin, bin: initialBin, isEdge, btn };
      dies.push(record);

      const showDie = () => {
        dieInfo.textContent = `DIE (${record.x}, ${record.y}) — ${BIN_LABELS[record.bin]}`;
        dieSub.textContent = record.isEdge
          ? 'Zone: edge-of-wafer ring · click to toggle bin'
          : 'Zone: interior die · click to toggle bin';
      };

      btn.addEventListener('mouseenter', showDie);
      btn.addEventListener('focus', showDie);
      btn.addEventListener('click', () => {
        record.bin = record.bin === 1 ? 9 : 1;
        btn.setAttribute('data-bin', String(record.bin));
        btn.setAttribute('aria-label', `Die (${record.x}, ${record.y}) ${BIN_LABELS[record.bin]}`);
        showDie();
        updateYield();
        onTick();
        onUnlock('wafer_tweaker');
      });

      grid.appendChild(btn);
    }
  }

  edgeBtn.addEventListener('click', () => {
    edgeHighlighted = !edgeHighlighted;
    for (const d of dies) {
      d.btn.setAttribute('data-ring', edgeHighlighted && d.isEdge ? 'true' : 'false');
    }
    edgeBtn.textContent = edgeHighlighted ? 'Hide Edge Ring' : 'Highlight Edge Ring';
  });

  resetBtn.addEventListener('click', () => {
    edgeHighlighted = false;
    edgeBtn.textContent = 'Highlight Edge Ring';
    for (const d of dies) {
      d.bin = d.initialBin;
      d.btn.setAttribute('data-bin', String(d.bin));
      d.btn.setAttribute('data-ring', 'false');
    }
    dieInfo.textContent = 'Wafer reset to baseline signature';
    updateYield();
  });

  updateYield();
  body.appendChild(grid);
  body.appendChild(infoPane);
  wrap.appendChild(body);
  appendBlock(wrap);
  onUnlock('yield_eng');
}
