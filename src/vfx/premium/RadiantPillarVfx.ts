import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type Pt = { x: number; y: number };
const COL = 0xf0e2b0;

/** Премиум: столб сияния - узкая колонна из 3 клеток. */
export async function playRadiantPillarVfx(
  layer: Container,
  tweens: TweenManager,
  cells: Pt[],
  cellSize = 124,
  onImpact?: () => void,
  screenShake?: (amp: number, dur: number) => void,
): Promise<void> {
  const root = new Container();
  root.eventMode = "none";
  layer.addChild(root);
  const glow = new Container();
  glow.blendMode = "add";
  glow.filters = [new BlurFilter({ strength: 2.3, quality: 2 })];
  root.addChild(glow);
  const crisp = new Container();
  root.addChild(crisp);

  screenShake?.(8, 0.14);
  const column = new Graphics();
  crisp.addChild(column);
  const cores: Sprite[] = [];
  for (const c of cells) {
    const s = new Sprite(TEX.lightGlow());
    s.anchor.set(0.5);
    s.tint = COL;
    s.blendMode = "add";
    s.position.set(c.x, c.y);
    s.scale.set(0.12);
    glow.addChild(s);
    cores.push(s);
  }

  let impactDone = false;
  await tweens.to(0.72, (t) => {
    const e = easeOutCubic(t);
    if (!impactDone && e >= 0.38) {
      impactDone = true;
      onImpact?.();
    }
    column.clear();
    if (cells.length) {
      const top = cells.reduce((a, b) => (a.y < b.y ? a : b));
      const bot = cells.reduce((a, b) => (a.y > b.y ? a : b));
      const midX = cells.reduce((s, c) => s + c.x, 0) / cells.length;
      column.moveTo(midX, top.y - cellSize * 0.6).lineTo(midX, bot.y + cellSize * 0.35).stroke({
        color: COL,
        width: 10 + e * 8,
        alpha: 0.35 + e * 0.35,
      });
      column.moveTo(midX, top.y - cellSize * 0.6).lineTo(midX, bot.y + cellSize * 0.35).stroke({
        color: 0xffffff,
        width: 2.2,
        alpha: 0.7 * (1 - e * 0.3),
      });
    }
    for (let i = 0; i < cells.length; i++) {
      const c = cells[i]!;
      const local = Math.max(0, Math.min(1, e * 1.3 - i * 0.08));
      cores[i]!.scale.set(0.15 + local * 0.45);
      cores[i]!.alpha = 0.55 + local * 0.4;
      column.circle(c.x, c.y, cellSize * 0.22 * local).stroke({
        color: COL,
        width: 2,
        alpha: local * 0.8,
      });
    }
  });

  await tweens.to(0.35, (t) => {
    const e = easeOutCubic(t);
    column.alpha = 1 - e;
    for (const s of cores) s.alpha = (1 - e) * 0.7;
  });

  column.destroy();
  for (const s of cores) s.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
