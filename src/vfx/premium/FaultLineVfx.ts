import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type CellHit = { x: number; y: number; full: boolean };

/** Премиум: линия разлома по клину. */
export async function playFaultLineVfx(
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

  const charge = new Sprite(TEX.earthGlow());
  charge.anchor.set(0.5);
  charge.position.set(origin.x, origin.y);
  glow.addChild(charge);

  await tweens.to(0.2, (t) => {
    charge.scale.set(0.3 + t * 0.7);
    charge.alpha = 0.45 + t * 0.45;
  });

  onImpact?.();
  screenShake?.(8, 0.14);

  const crack = new Graphics();
  crisp.addChild(crack);
  const dust: { g: Graphics; x: number; y: number; vx: number; vy: number }[] = [];
  for (const cell of cells) {
    for (let i = 0; i < (cell.full ? 8 : 5); i++) {
      const g = new Graphics();
      crisp.addChild(g);
      const ang = Math.random() * Math.PI * 2;
      dust.push({
        g,
        x: cell.x,
        y: cell.y,
        vx: Math.cos(ang) * (40 + Math.random() * 90),
        vy: Math.sin(ang) * (40 + Math.random() * 70) - 20,
      });
    }
  }

  await tweens.to(0.65, (t) => {
    const e = easeOutCubic(t);
    charge.alpha = (1 - e) * 0.55;
    charge.scale.set(1 + e * 0.7);
    crack.clear();
    for (let i = 0; i < cells.length; i++) {
      const c = cells[i]!;
      const local = Math.max(0, Math.min(1, e * 1.35 - i * 0.08));
      if (local <= 0) continue;
      const r = cellSize * (c.full ? 0.4 : 0.3) * local;
      crack.ellipse(c.x, c.y + 6, r, r * 0.55).fill({
        color: 0x6a4a28,
        alpha: (1 - local) * (c.full ? 0.5 : 0.35),
      });
      crack.ellipse(c.x, c.y + 6, r, r * 0.55).stroke({
        color: 0xe8d9a8,
        width: 2.2 * (1 - local) + 1,
        alpha: 1 - local,
      });
      if (i > 0) {
        const prev = cells[i - 1]!;
        crack.moveTo(prev.x, prev.y).lineTo(c.x, c.y).stroke({
          color: 0xc4a06a,
          width: 3 * (1 - local) + 1,
          alpha: (1 - local) * 0.7,
        });
      }
    }
    for (const d of dust) {
      d.g.clear();
      d.g.circle(0, 0, 2 + Math.random()).fill({ color: 0xc4a06a, alpha: 1 - e });
      d.g.x = d.x + d.vx * e;
      d.g.y = d.y + d.vy * e + 35 * e * e;
    }
  });

  charge.destroy();
  crack.destroy();
  for (const d of dust) d.g.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
