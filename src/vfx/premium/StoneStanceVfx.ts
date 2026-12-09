import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

/** Премиум: каменная стойка - утяжеление героя. */
export async function playStoneStanceVfx(
  layer: Container,
  tweens: TweenManager,
  x: number,
  y: number,
  radius = 48,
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

  const aura = new Sprite(TEX.earthGlow());
  aura.anchor.set(0.5);
  aura.position.set(x, y);
  glow.addChild(aura);

  const frame = new Graphics();
  crisp.addChild(frame);
  screenShake?.(5, 0.1);

  await tweens.to(0.6, (t) => {
    const e = easeOutCubic(t);
    aura.scale.set(0.35 + e * 0.9);
    aura.alpha = 0.55 * (1 - t * 0.25);
    frame.clear();
    const r = radius * (0.5 + e * 0.5);
    frame.roundRect(x - r * 0.55, y - r * 0.7, r * 1.1, r * 1.35, 8).stroke({
      color: 0xc4a06a,
      width: 3,
      alpha: 0.75,
    });
    frame.roundRect(x - r * 0.4, y - r * 0.55, r * 0.8, r * 1.05, 6).stroke({
      color: 0xe8d9a8,
      width: 1.6,
      alpha: 0.5,
    });
    frame.ellipse(x, y + r * 0.55, r * 0.5, r * 0.18).fill({
      color: 0x6a4a28,
      alpha: 0.4 * e,
    });
  });

  await tweens.to(0.28, (t) => {
    const a = 1 - t;
    aura.alpha = a * 0.35;
    frame.alpha = a;
  });

  aura.destroy();
  frame.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
