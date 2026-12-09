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

/** Эфирный разлом: тот же крест, что у шквала. */
export function etherBreachCells(origin: GridPos): GridPos[] {
  return squallCells(origin);
}

/**
 * Воздушная завеса: клик + влево/вправо + ближе к герою (row+1).
 * Клетки за краем игнорируются.
 */
export function airVeilCells(origin: GridPos): GridPos[] {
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

/** Соляной клин: клик (полный) + две клетки диагонали (вторичный). */
export function saltWedgeCells(origin: GridPos): { pos: GridPos; full: boolean }[] {
  const deltas = [
    { col: 0, row: 0, full: true },
    { col: 0, row: -2, full: false },
    { col: -1, row: 1, full: false },
  ];
  const out: { pos: GridPos; full: boolean }[] = [];
  for (const d of deltas) {
    const pos = { col: origin.col + d.col, row: origin.row + d.row };
    if (inBounds(pos)) out.push({ pos, full: d.full });
  }
  return out;
}

/**
 * Кольцо реакции / заряженное кольцо: клик без урона, шесть клеток кольца.
 * Оффсеты из карточки: (-1,-2), (0,-2), (-2,-1), (+1,-1), (-1,+1), (0,+1).
 */
export function reactionRingCells(origin: GridPos): GridPos[] {
  const deltas = [
    { col: -1, row: -2 },
    { col: 0, row: -2 },
    { col: -2, row: -1 },
    { col: 1, row: -1 },
    { col: -1, row: 1 },
    { col: 0, row: 1 },
  ];
  const out: GridPos[] = [];
  for (const d of deltas) {
    const p = { col: origin.col + d.col, row: origin.row + d.row };
    if (inBounds(p)) out.push(p);
  }
  return out;
}

/** Звезда разлома: клик без эффекта, четыре диагонали (как ядовитый куст). */
export function riftStarCells(origin: GridPos): GridPos[] {
  return poisonBushCells(origin);
}

/** Косой разрыв: тот же диагональный клин, что соляной. */
export function skewBreachCells(origin: GridPos): { pos: GridPos; full: boolean }[] {
  return saltWedgeCells(origin);
}

/** Заряженное кольцо: то же кольцо из 6 клеток. */
export function chargedRingCells(origin: GridPos): GridPos[] {
  return reactionRingCells(origin);
}

/** Ореол лжи: то же кольцо из 6 клеток. */
export function lieHaloCells(origin: GridPos): GridPos[] {
  return reactionRingCells(origin);
}

/**
 * Багровый веер: клик (полный) + две клетки ближе к герою (вторичный).
 * (0,0), (-1,+1), (+1,+1).
 */
export function crimsonSprayCells(origin: GridPos): { pos: GridPos; full: boolean }[] {
  const deltas = [
    { col: 0, row: 0, full: true },
    { col: -1, row: 1, full: false },
    { col: 1, row: 1, full: false },
  ];
  const out: { pos: GridPos; full: boolean }[] = [];
  for (const d of deltas) {
    const pos = { col: origin.col + d.col, row: origin.row + d.row };
    if (inBounds(pos)) out.push({ pos, full: d.full });
  }
  return out;
}

/** Алая дуга: то же кольцо из 6 клеток. */
export function scarletArcCells(origin: GridPos): GridPos[] {
  return reactionRingCells(origin);
}

/** Морозный венец: то же кольцо из 6 клеток. */
export function frostWreathCells(origin: GridPos): GridPos[] {
  return reactionRingCells(origin);
}

/** Пепельное кольцо: ортогональный крест из 4 клеток (клик без урона). */
export function ashRingCells(origin: GridPos): GridPos[] {
  return orthoNeighbors(origin);
}

/**
 * Угольная тропа: диагональ NW-SE через клик (3 клетки).
 * (dcol -1, drow -1), (0, 0), (dcol +1, drow +1).
 */
export function coalTrailCells(origin: GridPos): GridPos[] {
  const deltas = [
    { col: -1, row: -1 },
    { col: 0, row: 0 },
    { col: 1, row: 1 },
  ];
  const out: GridPos[] = [];
  for (const d of deltas) {
    const p = { col: origin.col + d.col, row: origin.row + d.row };
    if (inBounds(p)) out.push(p);
  }
  return out;
}

/** Двойной очаг: клетки слева и справа от пустого клика. */
export function twinHearthCells(origin: GridPos): GridPos[] {
  const deltas = [
    { col: -1, row: 0 },
    { col: 1, row: 0 },
  ];
  const out: GridPos[] = [];
  for (const d of deltas) {
    const p = { col: origin.col + d.col, row: origin.row + d.row };
    if (inBounds(p)) out.push(p);
  }
  return out;
}

/** Травля: клик без эффекта, четыре диагонали (как ядовитый куст / звезда разлома). */
export function harryingCells(origin: GridPos): GridPos[] {
  return poisonBushCells(origin);
}

/** Линия разлома: клик + две клетки (другой клин, чем соляной). */
export function faultLineCells(origin: GridPos): { pos: GridPos; full: boolean }[] {
  const deltas = [
    { col: 0, row: 0, full: true },
    { col: 1, row: -2, full: false },
    { col: -1, row: -1, full: false },
  ];
  const out: { pos: GridPos; full: boolean }[] = [];
  for (const d of deltas) {
    const pos = { col: origin.col + d.col, row: origin.row + d.row };
    if (inBounds(pos)) out.push({ pos, full: d.full });
  }
  return out;
}

/**
 * Заряженный разлом: клик без урона, ореол из 6 клеток.
 * (-1,-2), (+1,-2), (-2,-1), (+2,-1), (-2,+1), (+2,+1).
 */
export function chargedFissureCells(origin: GridPos): GridPos[] {
  const deltas = [
    { col: -1, row: -2 },
    { col: 1, row: -2 },
    { col: -2, row: -1 },
    { col: 2, row: -1 },
    { col: -2, row: 1 },
    { col: 2, row: 1 },
  ];
  const out: GridPos[] = [];
  for (const d of deltas) {
    const p = { col: origin.col + d.col, row: origin.row + d.row };
    if (inBounds(p)) out.push(p);
  }
  return out;
}

/** Каменный вал: клик + соседи слева/справа (как взмах когтей). */
export function stoneRampartCells(origin: GridPos): { pos: GridPos; full: boolean }[] {
  return clawSweepCells(origin);
}

/**
 * Обвал: клик без эффекта; A (-1,-1)/(0,-1); B (-1,+1)/(0,+1).
 */
export function rockfallCells(origin: GridPos): GridPos[] {
  const deltas = [
    { col: -1, row: -1 },
    { col: 0, row: -1 },
    { col: -1, row: 1 },
    { col: 0, row: 1 },
  ];
  const out: GridPos[] = [];
  for (const d of deltas) {
    const p = { col: origin.col + d.col, row: origin.row + d.row };
    if (inBounds(p)) out.push(p);
  }
  return out;
}

/** Каменный столб: весь столбец клика. */
export function stonePillarCells(origin: GridPos): { pos: GridPos; full: boolean }[] {
  return windPillarCells(origin);
}

/** Погребальная пыль: клик без эффекта, четыре диагонали. */
export function graveDustCells(origin: GridPos): GridPos[] {
  return poisonBushCells(origin);
}

/** Столб праха: весь столбец клика; якорь - полный урон. */
export function ashPillarCells(origin: GridPos): { pos: GridPos; full: boolean }[] {
  return windPillarCells(origin);
}

/** Ветряной столб: весь столбец клика; якорь - полный урон. */
export function windPillarCells(origin: GridPos): { pos: GridPos; full: boolean }[] {
  const out: { pos: GridPos; full: boolean }[] = [];
  if (origin.col < 0 || origin.col >= GRID_SIZE) return out;
  for (let row = 0; row < GRID_SIZE; row++) {
    out.push({ pos: { col: origin.col, row }, full: row === origin.row });
  }
  return out;
}

/** Взмах когтей: клик (полный урон) + соседи слева/справа на том же ряду. */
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
 * Дуговой раскол: клик (полный) + две клетки в стороны на соседнем ряду.
 * Не на дальнем (row 0) - раскол вдаль (drow -1); на дальнем - к герою (drow +1).
 */
export function arcSplitCells(origin: GridPos): { pos: GridPos; full: boolean }[] {
  const out: { pos: GridPos; full: boolean }[] = [];
  if (inBounds(origin)) out.push({ pos: { ...origin }, full: true });
  const drow = origin.row === 0 ? 1 : -1;
  for (const dc of [-1, 1]) {
    const pos = { col: origin.col + dc, row: origin.row + drow };
    if (inBounds(pos)) out.push({ pos, full: false });
  }
  return out;
}

/** Громовой столб: весь столбец клика. */
export function thunderPillarCells(origin: GridPos): { pos: GridPos; full: boolean }[] {
  return windPillarCells(origin);
}

/** Статическое поле: клик без эффекта, четыре диагонали. */
export function staticFieldCells(origin: GridPos): GridPos[] {
  return poisonBushCells(origin);
}

/** Пильная полоса: клик + соседи слева/справа на том же ряду. */
export function sawStripCells(origin: GridPos): GridPos[] {
  const out: GridPos[] = [];
  if (inBounds(origin)) out.push({ ...origin });
  for (const dc of [-1, 1]) {
    const pos = { col: origin.col + dc, row: origin.row };
    if (inBounds(pos)) out.push(pos);
  }
  return out;
}

/**
 * Косое проклятие: клик (полный) + ( +1,-1 ) и ( -1,+1 ).
 */
export function skewHexCells(origin: GridPos): { pos: GridPos; full: boolean }[] {
  const deltas = [
    { col: 0, row: 0, full: true },
    { col: 1, row: -1, full: false },
    { col: -1, row: 1, full: false },
  ];
  const out: { pos: GridPos; full: boolean }[] = [];
  for (const d of deltas) {
    const pos = { col: origin.col + d.col, row: origin.row + d.row };
    if (inBounds(pos)) out.push({ pos, full: d.full });
  }
  return out;
}

/** Поле сглаза: клик без эффекта, четыре угловые клетки. */
export function hexFieldCells(origin: GridPos): GridPos[] {
  return poisonBushCells(origin);
}

/** Чумная полоса: горизонтальный ряд из 3 (как взмах когтей). */
export function plagueBandCells(origin: GridPos): { pos: GridPos; full: boolean }[] {
  return clawSweepCells(origin);
}

/** Пелена мрака: клик без эффекта, ортогональный крест из 4 клеток. */
export function gloomVeilCells(origin: GridPos): GridPos[] {
  return ashRingCells(origin);
}

/**
 * Клин затмения: клик (полный) + две клетки вдаль по бокам.
 * (0,0), (-1,-1), (+1,-1).
 */
export function eclipseWedgeCells(origin: GridPos): { pos: GridPos; full: boolean }[] {
  const deltas = [
    { col: 0, row: 0, full: true },
    { col: -1, row: -1, full: false },
    { col: 1, row: -1, full: false },
  ];
  const out: { pos: GridPos; full: boolean }[] = [];
  for (const d of deltas) {
    const pos = { col: origin.col + d.col, row: origin.row + d.row };
    if (inBounds(pos)) out.push({ pos, full: d.full });
  }
  return out;
}

/** Трясина пустоты: столбец из 3 клеток через клик. */
export function voidMireCells(origin: GridPos): GridPos[] {
  const deltas = [
    { col: 0, row: -1 },
    { col: 0, row: 0 },
    { col: 0, row: 1 },
  ];
  const out: GridPos[] = [];
  for (const d of deltas) {
    const pos = { col: origin.col + d.col, row: origin.row + d.row };
    if (inBounds(pos)) out.push(pos);
  }
  return out;
}

/** Тотем рощи: клик + четыре ортогонали. */
export function groveTotemCells(origin: GridPos): GridPos[] {
  const out: GridPos[] = [];
  if (inBounds(origin)) out.push({ ...origin });
  out.push(...orthoNeighbors(origin));
  return out;
}

/** Живой частокол: столбец из 3 через клик (клик ±1 ряд). */
export function livingPalisadeCells(origin: GridPos): GridPos[] {
  const out: GridPos[] = [];
  for (const dr of [-1, 0, 1]) {
    const pos = { col: origin.col, row: origin.row + dr };
    if (inBounds(pos)) out.push(pos);
  }
  return out;
}

/**
 * Колючая поросль: клик без эффекта; A (-1,-1), (+1,-1), (+2,0), (-1,+1).
 */
export function briarGrowthCells(origin: GridPos): GridPos[] {
  const deltas = [
    { col: -1, row: -1 },
    { col: 1, row: -1 },
    { col: 2, row: 0 },
    { col: -1, row: 1 },
  ];
  const out: GridPos[] = [];
  for (const d of deltas) {
    const pos = { col: origin.col + d.col, row: origin.row + d.row };
    if (inBounds(pos)) out.push(pos);
  }
  return out;
}

/** Кольцо паники: ортогональный крест из 4 клеток (клик без эффекта). */
export function panicRingCells(origin: GridPos): GridPos[] {
  return ashRingCells(origin);
}

/** Раскол внимания: диагональ NW-SE через клик (3 клетки). */
export function attentionRiftCells(origin: GridPos): GridPos[] {
  return coalTrailCells(origin);
}

/** Поле забытья: тот же шахматный узор, что у Колючей поросли. */
export function oblivionFieldCells(origin: GridPos): GridPos[] {
  return briarGrowthCells(origin);
}

/** Косой град: диагональ NW-SE через клик (3 клетки). */
export function skewHailCells(origin: GridPos): GridPos[] {
  return coalTrailCells(origin);
}

/** Тихая петля: клик без эффекта, четыре угловые клетки. */
export function silentNooseCells(origin: GridPos): GridPos[] {
  return poisonBushCells(origin);
}

/**
 * Кольцо сияния: клик без эффекта; A/B полный, C/D вторичный.
 * A (-1,-2), B (+1,-1), C (-2,-1), D (-1,+1).
 */
export function haloRingCells(origin: GridPos): { pos: GridPos; full: boolean }[] {
  const deltas = [
    { col: -1, row: -2, full: true },
    { col: 1, row: -1, full: true },
    { col: -2, row: -1, full: false },
    { col: -1, row: 1, full: false },
  ];
  const out: { pos: GridPos; full: boolean }[] = [];
  for (const d of deltas) {
    const pos = { col: origin.col + d.col, row: origin.row + d.row };
    if (inBounds(pos)) out.push({ pos, full: d.full });
  }
  return out;
}

/** Столб сияния: столбец из 3 через клик (клик ±1 ряд). */
export function radiantPillarCells(origin: GridPos): GridPos[] {
  return livingPalisadeCells(origin);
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
