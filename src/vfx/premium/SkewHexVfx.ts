import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type CellHit = { x: number; y: number; full: boolean };
const COL = 0xa57ad4;

/** Премиум: косое проклятие - диагональный клин. */
export async function playSkewHexVfx(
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

  const charge = new Sprite(TEX.witchcraftGlow());
  charge.anchor.set(0.5);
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
  const sparks: { s: Sprite; x: number; y: number; vx: number; vy: number }[] = [];
  for (const cell of cells) {
    const n = cell.full ? 10 : 6;
    for (let i = 0; i < n; i++) {
      const s = new Sprite(TEX.witchcraftCore());
      s.anchor.set(0.5);
      s.blendMode = "add";
      glow.addChild(s);
      const ang = Math.random() * Math.PI * 2;
      sparks.push({
        s,
        x: cell.x,
        y: cell.y,
        vx: Math.cos(ang) * (40 + Math.random() * 90),
        vy: Math.sin(ang) * (40 + Math.random() * 90),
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
      spray.circle(c.x, c.y, r).fill({ color: COL, alpha: (1 - local) * (c.full ? 0.4 : 0.28) });
      spray.circle(c.x, c.y, r * 0.7).stroke({ color: 0xe8d0ff, width: 2, alpha: (1 - local) * 0.7 });
    }
    for (const sp of sparks) {
      sp.s.position.set(sp.x + sp.vx * e, sp.y + sp.vy * e);
      sp.s.scale.set(0.12 * (1 - e * 0.6));
      sp.s.alpha = (1 - e) * 0.9;
    }
  });

  charge.destroy();
  spray.destroy();
  for (const sp of sparks) sp.s.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
