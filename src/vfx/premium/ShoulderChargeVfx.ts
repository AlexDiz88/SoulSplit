import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type Pt = { x: number; y: number };
const COL = 0xc9b896;

/** Премиум: рывок плечом - толчок и притяжение цели. */
export async function playShoulderChargeVfx(
  layer: Container,
  tweens: TweenManager,
  from: Pt,
  to: Pt,
  onHit?: () => void,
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

  const charge = new Sprite(TEX.metalGlow());
  charge.anchor.set(0.5);
  charge.tint = COL;
  charge.position.set(from.x, from.y);
  glow.addChild(charge);

  const ghosts: Graphics[] = [];
  for (let i = 0; i < 5; i++) {
    const g = new Graphics();
    g.roundRect(-18, -24, 36, 48, 6).stroke({ color: COL, width: 2.2, alpha: 0.55 });
    g.position.set(from.x, from.y);
    crisp.addChild(g);
    ghosts.push(g);
  }

  await tweens.to(0.2, (t) => {
    const e = easeOutCubic(t);
    charge.x = from.x + (to.x - from.x) * e;
    charge.y = from.y + (to.y - from.y) * e;
    charge.scale.set(0.35 + e * 0.7);
    charge.alpha = 0.5 + e * 0.4;
    ghosts.forEach((g, i) => {
      const k = Math.max(0, e - i * 0.08);
      g.x = from.x + (to.x - from.x) * k;
      g.y = from.y + (to.y - from.y) * k;
      g.alpha = 0.45 * (1 - e);
    });
  });

  onHit?.();
  screenShake?.(9, 0.14);

  const burst = new Graphics();
  crisp.addChild(burst);
  const pull = new Graphics();
  crisp.addChild(pull);

  await tweens.to(0.55, (t) => {
    const e = easeOutCubic(t);
    charge.alpha = (1 - e) * 0.7;
    charge.scale.set(1 + e * 0.5);
    burst.clear();
    burst.circle(to.x, to.y, 14 + e * 42).stroke({
      color: COL,
      width: 3.5 * (1 - e) + 1,
      alpha: 1 - e,
    });
    burst.circle(to.x, to.y, 8 + e * 22).fill({ color: 0xffe6a0, alpha: (1 - e) * 0.35 });
    pull.clear();
    for (let i = 0; i < 8; i++) {
      const a = (Math.PI * 2 * i) / 8 + t;
      const r0 = 36 + e * 10;
      const r1 = 12 + e * 6;
      pull
        .moveTo(to.x + Math.cos(a) * r0, to.y + Math.sin(a) * r0)
        .lineTo(to.x + Math.cos(a) * r1, to.y + Math.sin(a) * r1)
        .stroke({ color: 0xffe6a0, width: 2, alpha: (1 - e) * 0.75 });
    }
  });

  for (const g of ghosts) g.destroy();
  charge.destroy();
  burst.destroy();
  pull.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
