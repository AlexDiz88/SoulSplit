import type { GridPos } from "../types";

export const GRID_SIZE = 4;

export function inBounds(pos: GridPos): boolean {
  return pos.col >= 0 && pos.col < GRID_SIZE && pos.row >= 0 && pos.row < GRID_SIZE;
}

export function neighbors(pos: GridPos): GridPos[] {
  const out: GridPos[] = [];
  for (let dc = -1; dc <= 1; dc++) {
    for (let dr = -1; dr <= 1; dr++) {
      if (dc === 0 && dr === 0) continue;
      const p = { col: pos.col + dc, row: pos.row + dr };
      if (inBounds(p)) out.push(p);
    }
  }
  return out;
}

export function blastCells(center: GridPos): GridPos[] {
  return [center, ...neighbors(center).filter((p) => Math.abs(p.col - center.col) + Math.abs(p.row - center.row) <= 1)];
}

/** Дыхание дракона: клик в ближнем ряду (полный урон) + до 3 клеток рядом в ряду выше (сниженный). За краем сетки - игнор. */
export function dragonBreathCells(origin: GridPos): { pos: GridPos; full: boolean }[] {
  const out: { pos: GridPos; full: boolean }[] = [];
  if (inBounds(origin)) out.push({ pos: { ...origin }, full: true });
  const above = origin.row - 1;
  for (let dc = -1; dc <= 1; dc++) {
    const pos = { col: origin.col + dc, row: above };
    if (inBounds(pos)) out.push({ pos, full: false });
  }
  return out;
}

/** Соседи только по стороне (не по диагонали). */
export function orthoNeighbors(pos: GridPos): GridPos[] {
  const deltas = [
    { col: 0, row: -1 },
    { col: -1, row: 0 },
    { col: 1, row: 0 },
    { col: 0, row: 1 },
  ];
  const out: GridPos[] = [];
  for (const d of deltas) {
    const p = { col: pos.col + d.col, row: pos.row + d.row };
    if (inBounds(p)) out.push(p);
  }
  return out;
}

/** Шквал: клик без урона, крест из четырёх соседних по стороне. */
export function squallCells(origin: GridPos): GridPos[] {
  return orthoNeighbors(origin);
}

/**
 * Воздушный карман: клик + влево/вправо + ближе к герою (row+1).
 * Клетки за краем игнорируются.
 */
export function airPocketCells(origin: GridPos): GridPos[] {
  const deltas = [
    { col: 0, row: 0 },
    { col: -1, row: 0 },
    { col: 1, row: 0 },
    { col: 0, row: 1 },
  ];
  const out: GridPos[] = [];
  for (const d of deltas) {
    const p = { col: origin.col + d.col, row: origin.row + d.row };
    if (inBounds(p)) out.push(p);
  }
  return out;
}

/** Ядовитый куст: клик без эффекта, четыре диагонали. */
export function poisonBushCells(origin: GridPos): GridPos[] {
  const deltas = [
    { col: -1, row: -1 },
    { col: 1, row: -1 },
    { col: -1, row: 1 },
    { col: 1, row: 1 },
  ];
  const out: GridPos[] = [];
  for (const d of deltas) {
    const p = { col: origin.col + d.col, row: origin.row + d.row };
    if (inBounds(p)) out.push(p);
  }
  return out;
}

/** Когтистый взмах: клик (полный урон) + соседи слева/справа на том же ряду. */
export function clawSweepCells(origin: GridPos): { pos: GridPos; full: boolean }[] {
  const out: { pos: GridPos; full: boolean }[] = [];
  if (inBounds(origin)) out.push({ pos: { ...origin }, full: true });
  for (const dc of [-1, 1]) {
    const pos = { col: origin.col + dc, row: origin.row };
    if (inBounds(pos)) out.push({ pos, full: false });
  }
  return out;
}

/**
 * Дух вепря: весь столбец клика, от ближнего ряда (row 3) к дальнему (row 0).
 */
export function boarSpiritColumn(col: number): GridPos[] {
  const out: GridPos[] = [];
  if (col < 0 || col >= GRID_SIZE) return out;
  for (let row = GRID_SIZE - 1; row >= 0; row--) {
    out.push({ col, row });
  }
  return out;
}

/**
 * Морозное дыхание: буква Т от клика на 1-м (ближнем) ряду.
 * Ствол на 3 клетки вдаль + бока на дальней клетке ствола. 4-й ряд не задевает.
 */
export function frostBreathCells(origin: GridPos): GridPos[] {
  const deltas = [
    { col: 0, row: 0 },
    { col: 0, row: -1 },
    { col: 0, row: -2 },
    { col: -1, row: -2 },
    { col: 1, row: -2 },
  ];
  const out: GridPos[] = [];
  for (const d of deltas) {
    const p = { col: origin.col + d.col, row: origin.row + d.row };
    if (inBounds(p)) out.push(p);
  }
  return out;
}
