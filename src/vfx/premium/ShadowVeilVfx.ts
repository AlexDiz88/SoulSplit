import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

const STEALTH = 0x9b7bb8;
const STEALTH_LIGHT = 0xd4c0e8;

/** Премиум: теневая завеса вокруг героя. */
export async function playShadowVeilVfx(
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
  glow.filters = [new BlurFilter({ strength: 2.4, quality: 2 })];
  root.addChild(glow);
  const crisp = new Container();
  root.addChild(crisp);

  const veil = new Sprite(TEX.shadowGlow());
  veil.anchor.set(0.5);
  veil.position.set(x, y);
  veil.tint = STEALTH;
  glow.addChild(veil);
  const rim = new Graphics();
  crisp.addChild(rim);
  const shards: Sprite[] = [];
  for (let i = 0; i < 7; i++) {
    const s = new Sprite(TEX.shadowGlow());
    s.anchor.set(0.5);
    s.tint = STEALTH_LIGHT;
    glow.addChild(s);
    shards.push(s);
  }

  await tweens.to(0.65, (t) => {
    const e = easeOutCubic(t);
    veil.scale.set(0.42 + e * 0.95);
    veil.alpha = 0.55 * (1 - t * 0.2);
    rim.clear();
    const r = radius * (0.55 + e * 0.7);
    for (let w = 0; w < 3; w++) {
      rim.circle(x, y, r * (0.72 + w * 0.14)).stroke({
        color: w % 2 ? STEALTH_LIGHT : STEALTH,
        width: 2.1,
        alpha: 0.55 - w * 0.1,
      });
    }
    for (let i = 0; i < shards.length; i++) {
      const a = (Math.PI * 2 * i) / shards.length - t * 2.2;
      const rr = r * (0.78 + Math.sin(t * 9 + i) * 0.08);
      const g = shards[i]!;
      g.position.set(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
      g.scale.set(0.12 + Math.sin(t * 7 + i) * 0.03);
      g.alpha = 0.4 + e * 0.4;
    }
  });

  await tweens.to(0.28, (t) => {
    const a = 1 - t;
    veil.alpha *= a;
    rim.alpha = a;
    for (const g of shards) g.alpha *= a;
  });

  veil.destroy();
  rim.destroy();
  for (const g of shards) g.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
