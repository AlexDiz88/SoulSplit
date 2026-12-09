import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

/** Премиум: рваная рана - когти + кровь. */
export async function playRendingWoundVfx(
  layer: Container,
  tweens: TweenManager,
  x: number,
  y: number,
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

  const charge = new Sprite(TEX.bloodGlow());
  charge.anchor.set(0.5);
  charge.position.set(x, y);
  glow.addChild(charge);
  await tweens.to(0.14, (t) => {
    charge.scale.set(0.3 + t * 0.7);
    charge.alpha = 0.5 + t * 0.45;
  });

  onHit?.();
  screenShake?.(7, 0.12);

  const claws = new Graphics();
  crisp.addChild(claws);
  const drops: { g: Graphics; vx: number; vy: number }[] = [];
  for (let i = 0; i < 12; i++) {
    const g = new Graphics();
    g.circle(0, 0, 2 + Math.random() * 3).fill({ color: 0xc45a4a, alpha: 0.95 });
    crisp.addChild(g);
    const a = -1.2 + Math.random() * 2.4;
    drops.push({
      g,
      vx: Math.cos(a) * (40 + Math.random() * 80),
      vy: Math.sin(a) * (40 + Math.random() * 80) - 30,
    });
  }

  await tweens.to(0.55, (t) => {
    const e = easeOutCubic(t);
    charge.alpha = (1 - e) * 0.7;
    claws.clear();
    for (let i = 0; i < 3; i++) {
      const ox = (i - 1) * 10;
      claws
        .moveTo(x + ox - 18, y - 22)
        .lineTo(x + ox + 8, y + 24)
        .stroke({ color: 0xffe0d0, width: 3.5 * (1 - e) + 1, alpha: 1 - e });
      claws
        .moveTo(x + ox - 18, y - 22)
        .lineTo(x + ox + 8, y + 24)
        .stroke({ color: 0xc45a4a, width: 1.5, alpha: (1 - e) * 0.85 });
    }
    for (const d of drops) {
      d.g.x = x + d.vx * e;
      d.g.y = y + d.vy * e + 40 * e * e;
      d.g.alpha = 1 - e;
    }
  });

  charge.destroy();
  claws.destroy();
  for (const d of drops) d.g.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
