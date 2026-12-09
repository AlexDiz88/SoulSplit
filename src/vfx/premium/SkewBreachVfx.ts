import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type CellHit = { x: number; y: number; full: boolean };

/** Премиум: косой разрыв пространства. */
export async function playSkewBreachVfx(
  layer: Container,
  tweens: TweenManager,
  origin: { x: number; y: number },
  cells: CellHit[],
  cellSize = 124,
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

  const charge = new Sprite(TEX.arcaneGlow());
  charge.anchor.set(0.5);
  charge.position.set(origin.x, origin.y);
  glow.addChild(charge);
  await tweens.to(0.2, (t) => {
    charge.scale.set(0.3 + t * 0.8);
    charge.alpha = 0.5 + t * 0.45;
  });
  screenShake?.(8, 0.14);

  const slash = new Graphics();
  crisp.addChild(slash);
  const shards: { g: Graphics; x: number; y: number; vx: number; vy: number }[] = [];
  for (const cell of cells) {
    const n = cell.full ? 12 : 7;
    for (let i = 0; i < n; i++) {
      const g = new Graphics();
      g.moveTo(0, 0).lineTo(14 + Math.random() * 10, 0).stroke({ color: 0xf0e0ff, width: 2, alpha: 0.95 });
      crisp.addChild(g);
      const ang = -0.9 + Math.random() * 1.8;
      shards.push({
        g,
        x: cell.x,
        y: cell.y,
        vx: Math.cos(ang) * (60 + Math.random() * 100),
        vy: Math.sin(ang) * (60 + Math.random() * 100),
      });
    }
  }

  await tweens.to(0.7, (t) => {
    const e = easeOutCubic(t);
    charge.alpha = (1 - e) * 0.6;
    slash.clear();
    for (let i = 0; i < cells.length; i++) {
      const c = cells[i]!;
      const local = Math.max(0, Math.min(1, e * 1.3 - i * 0.08));
      if (local <= 0) continue;
      const r = cellSize * (c.full ? 0.42 : 0.3) * local;
      slash.circle(c.x, c.y, r).fill({ color: 0xc45ad4, alpha: (1 - local) * (c.full ? 0.4 : 0.28) });
      slash.moveTo(c.x - r, c.y + r * 0.2).lineTo(c.x + r, c.y - r * 0.35).stroke({
        color: 0xe8c0ff,
        width: 4 * (1 - local) + 1,
        alpha: 1 - local,
      });
    }
    for (const s of shards) {
      s.g.x = s.x + s.vx * e;
      s.g.y = s.y + s.vy * e;
      s.g.alpha = 1 - e;
      s.g.rotation = e * 2;
    }
  });

  charge.destroy();
  slash.destroy();
  for (const s of shards) s.g.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
