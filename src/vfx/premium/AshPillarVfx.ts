import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type Pt = { x: number; y: number };
type CellHit = { x: number; y: number; full: boolean };

const NECRO = 0x8aaa78;
const ASH = 0xb8a890;

/** Премиум: постановка столбца праха. */
export async function playAshPillarArmVfx(
  layer: Container,
  tweens: TweenManager,
  cells: CellHit[],
  cellSize = 124,
  screenShake?: (amp: number, dur: number) => void,
): Promise<void> {
  const root = new Container();
  root.eventMode = "none";
  layer.addChild(root);
  const glow = new Container();
  glow.blendMode = "add";
  glow.filters = [new BlurFilter({ strength: 2.1, quality: 2 })];
  root.addChild(glow);
  const crisp = new Container();
  root.addChild(crisp);

  const marks = new Graphics();
  crisp.addChild(marks);
  const smokes: Sprite[] = [];
  for (const c of cells) {
    const s = new Sprite(TEX.smoke());
    s.anchor.set(0.5);
    s.tint = NECRO;
    s.position.set(c.x, c.y);
    s.scale.set(0.12);
    s.alpha = 0.2;
    glow.addChild(s);
    smokes.push(s);
  }
  screenShake?.(3, 0.08);

  await tweens.to(0.5, (t) => {
    const e = easeOutCubic(t);
    marks.clear();
    for (let i = 0; i < cells.length; i++) {
      const c = cells[i]!;
      const local = Math.max(0, Math.min(1, e * 1.3 - i * 0.06));
      const s = smokes[i]!;
      s.scale.set(0.15 + local * 0.35);
      s.alpha = 0.25 + local * 0.45;
      marks.ellipse(c.x, c.y, cellSize * 0.2 * local, cellSize * 0.12 * local).stroke({
        color: ASH,
        width: 2,
        alpha: local * 0.75,
      });
    }
    if (cells.length >= 2) {
      const first = cells[0]!;
      const last = cells[cells.length - 1]!;
      marks.moveTo(first.x, first.y).lineTo(last.x, last.y).stroke({
        color: NECRO,
        width: 1.5,
        alpha: e * 0.45,
      });
    }
  });

  marks.destroy();
  for (const s of smokes) s.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}

/** Премиум: срыв столбца праха. */
export async function playAshPillarDetonateVfx(
  layer: Container,
  tweens: TweenManager,
  cells: CellHit[],
  cellSize = 124,
  onDetonate?: () => void,
  screenShake?: (amp: number, dur: number) => void,
): Promise<void> {
  const root = new Container();
  root.eventMode = "none";
  layer.addChild(root);
  const glow = new Container();
  glow.blendMode = "add";
  glow.filters = [new BlurFilter({ strength: 2.4, quality: 2 })];
  root.addChild(glow);
  const crisp = new Container();
  root.addChild(crisp);

  const column = new Graphics();
  crisp.addChild(column);
  const cores: Sprite[] = [];
  for (const c of cells) {
    const s = new Sprite(c.full ? TEX.necroGlow() : TEX.necroCore());
    s.anchor.set(0.5);
    s.blendMode = "add";
    s.position.set(c.x, c.y);
    s.scale.set(0.12);
    glow.addChild(s);
    cores.push(s);
  }

  onDetonate?.();
  screenShake?.(8, 0.14);

  await tweens.to(0.7, (t) => {
    const e = easeOutCubic(t);
    column.clear();
    for (let i = 0; i < cells.length; i++) {
      const c = cells[i]!;
      const local = Math.max(0, Math.min(1, e * 1.35 - i * 0.05));
      if (local <= 0) continue;
      const w = cellSize * (c.full ? 0.34 : 0.26) * local;
      const h = cellSize * 0.55 * local;
      column.ellipse(c.x, c.y - h * 0.35, w, h).fill({
        color: NECRO,
        alpha: (1 - local) * (c.full ? 0.4 : 0.28),
      });
      column.ellipse(c.x, c.y - h * 0.35, w, h).stroke({
        color: 0xd8ecc0,
        width: 2.5 * (1 - local) + 1,
        alpha: 1 - local,
      });
      const s = cores[i]!;
      s.scale.set((c.full ? 0.35 : 0.22) + local * 0.4);
      s.alpha = (1 - local * 0.55) * 0.9;
      s.y = c.y - local * 28;
    }
  });

  column.destroy();
  for (const s of cores) s.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}

/** Совместимость: якорь не обязателен, оставлено для симметрии с rockfall. */
export type AshPillarPt = Pt;
