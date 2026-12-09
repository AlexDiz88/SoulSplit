import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type CellHit = { x: number; y: number; full: boolean };
const BLOOD = 0xd45454;

/** Премиум: багровый веер по клину. */
export async function playCrimsonSprayVfx(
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
  glow.filters = [new BlurFilter({ strength: 2.3, quality: 2 })];
  root.addChild(glow);
  const crisp = new Container();
  root.addChild(crisp);

  const charge = new Sprite(TEX.bloodGlow());
  charge.anchor.set(0.5);
  charge.tint = BLOOD;
  charge.position.set(origin.x, origin.y);
  glow.addChild(charge);

  await tweens.to(0.2, (t) => {
    charge.scale.set(0.35 + t * 0.75);
    charge.alpha = 0.45 + t * 0.5;
  });

  onImpact?.();
  screenShake?.(8, 0.14);

  const spray = new Graphics();
  crisp.addChild(spray);
  const drops: { s: Sprite; x: number; y: number; vx: number; vy: number }[] = [];
  for (const cell of cells) {
    const n = cell.full ? 10 : 6;
    for (let i = 0; i < n; i++) {
      const s = new Sprite(TEX.bloodGlow());
      s.anchor.set(0.5);
      s.blendMode = "add";
      s.tint = i % 2 ? 0xff8080 : BLOOD;
      s.scale.set(0.08);
      glow.addChild(s);
      const ang = Math.random() * Math.PI * 2;
      drops.push({
        s,
        x: cell.x,
        y: cell.y,
        vx: Math.cos(ang) * (50 + Math.random() * 100),
        vy: Math.sin(ang) * (50 + Math.random() * 100),
      });
    }
  }

  await tweens.to(0.7, (t) => {
    const e = easeOutCubic(t);
    charge.alpha = (1 - e) * 0.65;
    charge.scale.set(1 + e * 0.9);
    spray.clear();
    for (let i = 0; i < cells.length; i++) {
      const c = cells[i]!;
      const local = Math.max(0, Math.min(1, e * 1.3 - i * 0.08));
      if (local <= 0) continue;
      const r = cellSize * (c.full ? 0.42 : 0.32) * local;
      spray.circle(c.x, c.y, r).fill({ color: BLOOD, alpha: (1 - local) * (c.full ? 0.42 : 0.28) });
      spray.circle(c.x, c.y, r * 0.7).stroke({
        color: 0xff9090,
        width: 2,
        alpha: (1 - local) * 0.7,
      });
    }
    for (const d of drops) {
      d.s.x = d.x + d.vx * e;
      d.s.y = d.y + d.vy * e;
      d.s.alpha = (1 - e) * 0.9;
      d.s.scale.set(0.1 + (1 - e) * 0.12);
    }
  });

  charge.destroy();
  spray.destroy();
  for (const d of drops) d.s.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
