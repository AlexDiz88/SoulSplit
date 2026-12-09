import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

/** Премиум: осыпание - рыхлый грунт под целью. */
export async function playCrumbleVfx(
  layer: Container,
  tweens: TweenManager,
  from: { x: number; y: number },
  to: { x: number; y: number },
  onImpact?: () => void,
  screenShake?: (amp: number, dur: number) => void,
): Promise<void> {
  const root = new Container();
  root.eventMode = "none";
  layer.addChild(root);
  const glow = new Container();
  glow.blendMode = "add";
  glow.filters = [new BlurFilter({ strength: 2, quality: 2 })];
  root.addChild(glow);
  const crisp = new Container();
  root.addChild(crisp);

  const bolt = new Sprite(TEX.earthCore());
  bolt.anchor.set(0.5);
  bolt.blendMode = "add";
  bolt.position.set(from.x, from.y);
  bolt.scale.set(0.22);
  glow.addChild(bolt);

  await tweens.to(0.28, (t) => {
    const e = easeOutCubic(t);
    bolt.x = from.x + (to.x - from.x) * e;
    bolt.y = from.y + (to.y - from.y) * e;
    bolt.scale.set(0.22 + e * 0.2);
    bolt.alpha = 0.7 + t * 0.25;
  });

  onImpact?.();
  screenShake?.(6, 0.12);
  bolt.destroy();

  const dust = new Graphics();
  crisp.addChild(dust);
  const aura = new Sprite(TEX.earthGlow());
  aura.anchor.set(0.5);
  aura.position.set(to.x, to.y + 8);
  glow.addChild(aura);

  const grains: { g: Graphics; vx: number; vy: number }[] = [];
  for (let i = 0; i < 10; i++) {
    const g = new Graphics();
    crisp.addChild(g);
    const ang = Math.random() * Math.PI * 2;
    grains.push({
      g,
      vx: Math.cos(ang) * (30 + Math.random() * 70),
      vy: Math.sin(ang) * (20 + Math.random() * 50) - 15,
    });
  }

  await tweens.to(0.55, (t) => {
    const e = easeOutCubic(t);
    aura.scale.set(0.35 + e * 0.7);
    aura.alpha = (1 - e) * 0.65;
    dust.clear();
    dust.ellipse(to.x, to.y + 10, 34 * (1 - e * 0.3), 16 * (1 - e * 0.3)).fill({
      color: 0x8a6a3a,
      alpha: (1 - e) * 0.45,
    });
    dust.ellipse(to.x, to.y + 10, 34 * (1 - e * 0.3), 16 * (1 - e * 0.3)).stroke({
      color: 0xe8d9a8,
      width: 2,
      alpha: 1 - e,
    });
    for (const g of grains) {
      g.g.clear();
      g.g.circle(0, 0, 1.5 + Math.random()).fill({ color: 0xc4a06a, alpha: 1 - e });
      g.g.x = to.x + g.vx * e;
      g.g.y = to.y + g.vy * e + 25 * e * e;
    }
  });

  aura.destroy();
  dust.destroy();
  for (const g of grains) g.g.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
