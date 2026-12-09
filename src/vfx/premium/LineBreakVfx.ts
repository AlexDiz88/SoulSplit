import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type Pt = { x: number; y: number };
const COL = 0xc9b896;

/** Премиум: раскол строя - диагональный удар по трём клеткам. */
export async function playLineBreakVfx(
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
  glow.filters = [new BlurFilter({ strength: 2.2, quality: 2 })];
  root.addChild(glow);
  const crisp = new Container();
  root.addChild(crisp);

  const trail = new Graphics();
  crisp.addChild(trail);
  const sparks: Sprite[] = [];
  for (const c of cells) {
    const s = new Sprite(TEX.metalGlow());
    s.anchor.set(0.5);
    s.tint = COL;
    s.position.set(c.x, c.y);
    s.scale.set(0.08);
    glow.addChild(s);
    sparks.push(s);
  }

  await tweens.to(0.22, (t) => {
    trail.clear();
    for (let i = 0; i < cells.length; i++) {
      const c = cells[i]!;
      const local = Math.max(0, Math.min(1, t * 1.5 - i * 0.12));
      if (i > 0) {
        const prev = cells[i - 1]!;
        trail.moveTo(prev.x, prev.y).lineTo(c.x, c.y).stroke({
          color: COL,
          width: 4 * local,
          alpha: 0.85 * local,
        });
      }
      sparks[i]!.scale.set(0.1 + local * 0.45);
      sparks[i]!.alpha = 0.4 + local * 0.55;
    }
  });

  screenShake?.(8, 0.14);
  onImpact?.();

  const floor = new Graphics();
  crisp.addChild(floor);
  await tweens.to(0.55, (t) => {
    const e = easeOutCubic(t);
    trail.clear();
    floor.clear();
    for (let i = 0; i < cells.length; i++) {
      const c = cells[i]!;
      if (i > 0) {
        const prev = cells[i - 1]!;
        trail.moveTo(prev.x, prev.y).lineTo(c.x, c.y).stroke({
          color: 0xffe6a0,
          width: 3 * (1 - e) + 1,
          alpha: (1 - e) * 0.8,
        });
      }
      const half = cellSize * 0.38;
      floor.roundRect(c.x - half, c.y - half, half * 2, half * 2, 7).fill({
        color: COL,
        alpha: 0.12 * (1 - e),
      });
      floor.circle(c.x, c.y, 10 + e * 22).stroke({
        color: COL,
        width: 2.2 * (1 - e),
        alpha: 1 - e,
      });
      sparks[i]!.alpha = (1 - e) * 0.7;
      sparks[i]!.scale.set(0.55 + e * 0.35);
    }
  });

  trail.destroy();
  floor.destroy();
  for (const s of sparks) s.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
