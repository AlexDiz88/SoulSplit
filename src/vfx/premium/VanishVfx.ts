import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

const STEALTH = 0x9b7bb8;
const STEALTH_LIGHT = 0xd4c0e8;

/** Премиум: исчезновение героя в тень. */
export async function playVanishVfx(
  layer: Container,
  tweens: TweenManager,
  x: number,
  y: number,
  radius = 48,
): Promise<void> {
  const root = new Container();
  root.eventMode = "none";
  layer.addChild(root);
  const glow = new Container();
  glow.blendMode = "add";
  glow.filters = [new BlurFilter({ strength: 2.5, quality: 2 })];
  root.addChild(glow);
  const crisp = new Container();
  root.addChild(crisp);

  const veil = new Sprite(TEX.shadowGlow());
  veil.anchor.set(0.5);
  veil.position.set(x, y);
  veil.tint = STEALTH;
  glow.addChild(veil);
  const swirls = new Graphics();
  crisp.addChild(swirls);
  const wisps: Sprite[] = [];
  for (let i = 0; i < 8; i++) {
    const s = new Sprite(TEX.shadowGlow());
    s.anchor.set(0.5);
    s.tint = STEALTH_LIGHT;
    s.alpha = 0.4;
    glow.addChild(s);
    wisps.push(s);
  }

  await tweens.to(0.55, (t) => {
    const e = easeOutCubic(t);
    veil.scale.set(0.5 + e * 1.1);
    veil.alpha = 0.65 * (1 - t * 0.35);
    swirls.clear();
    const r = radius * (0.5 + e * 0.7);
    for (let w = 0; w < 3; w++) {
      swirls.circle(x, y, r * (0.65 + w * 0.18)).stroke({
        color: w % 2 ? STEALTH_LIGHT : STEALTH,
        width: 2.2,
        alpha: 0.55 - w * 0.1,
      });
    }
    for (let i = 0; i < wisps.length; i++) {
      const a = (Math.PI * 2 * i) / wisps.length + t * 3;
      const rr = r * (0.7 + Math.sin(t * 10 + i) * 0.12);
      const g = wisps[i]!;
      g.position.set(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
      g.scale.set(0.14 + Math.sin(t * 8 + i) * 0.04);
      g.alpha = 0.35 + e * 0.4;
    }
  });

  await tweens.to(0.28, (t) => {
    const a = 1 - t;
    veil.alpha *= a;
    swirls.alpha = a;
    for (const g of wisps) g.alpha *= a;
  });

  veil.destroy();
  swirls.destroy();
  for (const g of wisps) g.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
