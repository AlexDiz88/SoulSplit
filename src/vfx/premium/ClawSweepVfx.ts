import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type Pt = { x: number; y: number };

/** Премиум "Когтистый взмах": дуга когтей через ряд клеток. */
export async function playClawSweepVfx(
  layer: Container,
  tweens: TweenManager,
  origin: Pt,
  targets: Pt[],
  cellSize = 124,
  screenShake?: (amp: number, dur: number) => void,
): Promise<void> {
  const root = new Container();
  root.eventMode = "none";
  layer.addChild(root);

  const glow = new Container();
  glow.blendMode = "add";
  glow.filters = [new BlurFilter({ strength: 1.8, quality: 2 })];
  root.addChild(glow);
  const crisp = new Container();
  root.addChild(crisp);

  const sorted = [...targets].sort((a, b) => a.x - b.x);
  const left = sorted[0] ?? origin;
  const right = sorted[sorted.length - 1] ?? origin;
  const midY = sorted.reduce((s, p) => s + p.y, 0) / Math.max(1, sorted.length);

  const charge = new Sprite(TEX.goldGlow());
  charge.anchor.set(0.5);
  charge.tint = 0xd08a45;
  charge.position.set(origin.x, origin.y);
  glow.addChild(charge);

  await tweens.to(0.16, (t) => {
    charge.scale.set(0.3 + t * 0.5);
    charge.alpha = 0.5 + t * 0.35;
  });

  const slash = new Graphics();
  crisp.addChild(slash);
  const trail = new Graphics();
  trail.blendMode = "add";
  glow.addChild(trail);
  const floor = new Graphics();
  crisp.addChild(floor);

  screenShake?.(6, 0.12);

  await tweens.to(0.42, (t) => {
    const e = easeOutCubic(t);
    slash.clear();
    trail.clear();
    floor.clear();

    const x0 = left.x - cellSize * 0.15;
    const x1 = left.x + (right.x - left.x) * e + cellSize * 0.15;
    for (let i = 0; i < 3; i++) {
      const oy = -10 + i * 10;
      slash
        .moveTo(x0, midY + oy - 6)
        .quadraticCurveTo((x0 + x1) / 2, midY + oy - 28 - i * 4, x1, midY + oy + 4)
        .stroke({ color: i === 1 ? 0xffe0b0 : 0xd08a45, width: 4 - i, alpha: 0.95 - i * 0.15 });
      trail
        .moveTo(x0, midY + oy - 4)
        .quadraticCurveTo((x0 + x1) / 2, midY + oy - 22, x1, midY + oy + 2)
        .stroke({ color: 0xffc078, width: 8, alpha: 0.25 * (1 - t) });
    }

    for (const c of targets) {
      const appear = Math.max(0, Math.min(1, (e * targets.length - targets.indexOf(c) * 0.2) / 0.6));
      if (appear <= 0) continue;
      const half = cellSize * 0.4;
      floor.roundRect(c.x - half, c.y - half, half * 2, half * 2, 8).fill({
        color: 0xd08a45,
        alpha: 0.1 + appear * 0.18,
      });
      floor.roundRect(c.x - half, c.y - half, half * 2, half * 2, 8).stroke({
        color: 0xffe0b0,
        width: 2,
        alpha: appear * 0.7,
      });
    }
    charge.alpha = (1 - t) * 0.4;
  });

  await tweens.to(0.28, (t) => {
    slash.alpha = 1 - t;
    trail.alpha = 1 - t;
    floor.alpha = 1 - t;
  });

  charge.destroy();
  slash.destroy();
  trail.destroy();
  floor.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
