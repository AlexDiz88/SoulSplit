import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type Pt = { x: number; y: number };

const DARK = 0x8a74b0;
const EDGE = 0xd4c4f0;
const VOID = 0x2a1e3a;

/** Премиум: постановка трясины пустоты. */
export async function playVoidMireArmVfx(
  layer: Container,
  tweens: TweenManager,
  cells: Pt[],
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
    s.tint = DARK;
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
      const local = Math.max(0, Math.min(1, e * 1.3 - i * 0.08));
      smokes[i]!.scale.set(0.15 + local * 0.35);
      smokes[i]!.alpha = 0.25 + local * 0.45;
      marks.ellipse(c.x, c.y, cellSize * 0.22 * local, cellSize * 0.12 * local).stroke({
        color: EDGE,
        width: 2,
        alpha: local * 0.75,
      });
      marks.ellipse(c.x, c.y, cellSize * 0.12 * local, cellSize * 0.07 * local).fill({
        color: VOID,
        alpha: local * 0.35,
      });
    }
  });

  marks.destroy();
  for (const s of smokes) s.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}

/** Премиум: срыв трясины пустоты. */
export async function playVoidMireDetonateVfx(
  layer: Container,
  tweens: TweenManager,
  cells: Pt[],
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
    const s = new Sprite(TEX.darkGlow());
    s.anchor.set(0.5);
    s.tint = EDGE;
    s.position.set(c.x, c.y);
    s.scale.set(0.12);
    glow.addChild(s);
    cores.push(s);
  }

  onDetonate?.();
  screenShake?.(8, 0.14);

  await tweens.to(0.65, (t) => {
    const e = easeOutCubic(t);
    column.clear();
    for (let i = 0; i < cells.length; i++) {
      const c = cells[i]!;
      const local = Math.max(0, Math.min(1, e * 1.35 - i * 0.06));
      if (local <= 0) continue;
      column.ellipse(c.x, c.y, cellSize * 0.3 * local, cellSize * 0.18 * local).stroke({
        color: DARK,
        width: 3,
        alpha: (1 - local * 0.4) * 0.9,
      });
      column.ellipse(c.x, c.y + 6, cellSize * 0.2 * local, cellSize * 0.1 * local).fill({
        color: VOID,
        alpha: (1 - local) * 0.55,
      });
      cores[i]!.scale.set(0.2 + local * 0.55);
      cores[i]!.alpha = 1 - local * 0.55;
    }
  });

  column.destroy();
  for (const s of cores) s.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
