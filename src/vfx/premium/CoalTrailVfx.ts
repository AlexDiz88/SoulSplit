import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type Pt = { x: number; y: number };
const FIRE = 0xff7a3d;

/** Премиум: угольная тропа - диагональ и тлеющее поле. */
export async function playCoalTrailVfx(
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
  const coals: Sprite[] = [];
  for (const c of cells) {
    const s = new Sprite(TEX.fireCore());
    s.anchor.set(0.5);
    s.tint = FIRE;
    s.position.set(c.x, c.y);
    s.scale.set(0.08);
    glow.addChild(s);
    coals.push(s);
  }

  await tweens.to(0.22, (t) => {
    trail.clear();
    for (let i = 0; i < cells.length; i++) {
      const c = cells[i]!;
      const local = Math.max(0, Math.min(1, t * 1.5 - i * 0.12));
      if (i > 0) {
        const prev = cells[i - 1]!;
        trail.moveTo(prev.x, prev.y).lineTo(c.x, c.y).stroke({
          color: FIRE,
          width: 4 * local,
          alpha: local * 0.7,
        });
      }
      coals[i]!.scale.set(0.1 + local * 0.22);
      coals[i]!.alpha = 0.4 + local * 0.55;
    }
  });

  onImpact?.();
  screenShake?.(7, 0.12);

  await tweens.to(0.5, (t) => {
    const e = easeOutCubic(t);
    trail.clear();
    for (let i = 0; i < cells.length; i++) {
      const c = cells[i]!;
      if (i > 0) {
        const prev = cells[i - 1]!;
        trail.moveTo(prev.x, prev.y).lineTo(c.x, c.y).stroke({
          color: 0xffa060,
          width: 3 * (1 - e * 0.5),
          alpha: (1 - e) * 0.55,
        });
      }
      trail.ellipse(c.x, c.y + 6, cellSize * 0.28 * (0.7 + e * 0.3), cellSize * 0.16).fill({
        color: FIRE,
        alpha: (1 - e) * 0.35,
      });
      coals[i]!.scale.set(0.28 * (1 - e * 0.4));
      coals[i]!.alpha = 0.7 * (1 - e);
      coals[i]!.rotation = t * 3 + i;
    }
  });

  trail.destroy();
  for (const s of coals) s.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
