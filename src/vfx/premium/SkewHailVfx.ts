import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type Pt = { x: number; y: number };
const COL = 0xa3b56a;

/** Премиум: косой град по диагонали. */
export async function playSkewHailVfx(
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

  const trail = new Graphics();
  crisp.addChild(trail);
  const tips: Sprite[] = [];
  for (const c of cells) {
    const s = new Sprite(TEX.huntCore());
    s.anchor.set(0.5);
    s.position.set(c.x, c.y);
    s.scale.set(0.08);
    glow.addChild(s);
    tips.push(s);
  }

  await tweens.to(0.28, (t) => {
    trail.clear();
    for (let i = 0; i < cells.length; i++) {
      const c = cells[i]!;
      const local = Math.max(0, Math.min(1, t * 1.5 - i * 0.12));
      if (i > 0) {
        const prev = cells[i - 1]!;
        trail.moveTo(prev.x, prev.y).lineTo(c.x, c.y).stroke({
          color: COL,
          width: 3.5 * local,
          alpha: local * 0.75,
        });
      }
      tips[i]!.scale.set(0.1 + local * 0.28);
      tips[i]!.alpha = 0.4 + local * 0.55;
    }
  });

  onImpact?.();
  screenShake?.(6, 0.12);

  const burst = new Graphics();
  crisp.addChild(burst);
  await tweens.to(0.42, (t) => {
    const e = easeOutCubic(t);
    burst.clear();
    for (const c of cells) {
      burst.circle(c.x, c.y, cellSize * 0.12 + e * cellSize * 0.22).stroke({
        color: COL,
        width: 2.5,
        alpha: (1 - e) * 0.9,
      });
    }
    for (const s of tips) {
      s.alpha = (1 - e) * 0.7;
      s.scale.set(0.35 * (1 - e * 0.4));
    }
  });

  root.destroy({ children: true });
}
