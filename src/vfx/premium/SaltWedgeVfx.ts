import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type CellHit = { x: number; y: number; full: boolean };

/** Премиум: соляной клин по диагонали. */
export async function playSaltWedgeVfx(
  layer: Container,
  tweens: TweenManager,
  origin: { x: number; y: number },
  cells: CellHit[],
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

  const charge = new Sprite(TEX.acidGlow());
  charge.anchor.set(0.5);
  charge.tint = 0xe8e0c8;
  charge.position.set(origin.x, origin.y);
  glow.addChild(charge);

  await tweens.to(0.22, (t) => {
    charge.scale.set(0.35 + t * 0.7);
    charge.alpha = 0.45 + t * 0.5;
  });

  onImpact?.();
  screenShake?.(7, 0.13);

  const spray = new Graphics();
  crisp.addChild(spray);
  const crystals: { g: Graphics; x: number; y: number; vx: number; vy: number; rot: number }[] = [];
  for (const cell of cells) {
    const n = cell.full ? 10 : 6;
    for (let i = 0; i < n; i++) {
      const g = new Graphics();
      const len = 6 + Math.random() * (cell.full ? 14 : 9);
      g.moveTo(0, -len * 0.5)
        .lineTo(len * 0.28, 0)
        .lineTo(0, len * 0.5)
        .lineTo(-len * 0.28, 0)
        .closePath()
        .fill({ color: 0xf0ecd8, alpha: 0.95 });
      crisp.addChild(g);
      const ang = Math.random() * Math.PI * 2;
      crystals.push({
        g,
        x: cell.x,
        y: cell.y,
        vx: Math.cos(ang) * (40 + Math.random() * 90),
        vy: Math.sin(ang) * (40 + Math.random() * 90),
        rot: (Math.random() - 0.5) * 8,
      });
    }
  }

  await tweens.to(0.7, (t) => {
    const e = easeOutCubic(t);
    charge.alpha = (1 - e) * 0.6;
    charge.scale.set(1 + e * 0.8);
    spray.clear();
    for (let i = 0; i < cells.length; i++) {
      const c = cells[i]!;
      const local = Math.max(0, Math.min(1, e * 1.25 - i * 0.08));
      if (local <= 0) continue;
      const r = cellSize * (c.full ? 0.42 : 0.32) * local;
      spray.circle(c.x, c.y, r).fill({ color: 0xc8e86a, alpha: (1 - local) * (c.full ? 0.4 : 0.28) });
      spray.circle(c.x, c.y, r).stroke({ color: 0xf5f0dc, width: 2.5 * (1 - local) + 1, alpha: 1 - local });
    }
    for (const c of crystals) {
      c.g.x = c.x + c.vx * e;
      c.g.y = c.y + c.vy * e + 40 * e * e;
      c.g.rotation = c.rot * e;
      c.g.alpha = 1 - e;
      c.g.scale.set(1 + e * 0.4);
    }
  });

  charge.destroy();
  spray.destroy();
  for (const c of crystals) c.g.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
