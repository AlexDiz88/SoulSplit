import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

/** Премиум: гранитная оболочка - плиты и щит. */
export async function playGraniteShellVfx(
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
  glow.filters = [new BlurFilter({ strength: 2.2, quality: 2 })];
  root.addChild(glow);
  const crisp = new Container();
  root.addChild(crisp);

  const aura = new Sprite(TEX.earthGlow());
  aura.anchor.set(0.5);
  aura.position.set(x, y);
  glow.addChild(aura);

  const shell = new Graphics();
  crisp.addChild(shell);
  screenShake?.(4, 0.1);

  await tweens.to(0.55, (t) => {
    const e = easeOutCubic(t);
    aura.scale.set(0.35 + e * 0.95);
    aura.alpha = 0.55 * (1 - t * 0.3);
    shell.clear();
    const r = radius * (0.5 + e * 0.55);
    shell.circle(x, y, r).stroke({ color: 0xc4a06a, width: 3.5, alpha: 0.8 });
    shell.circle(x, y, r * 0.72).stroke({ color: 0xe8d9a8, width: 1.8, alpha: 0.55 });
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI * 2 * i) / 6 + t * 0.3;
      const px = x + Math.cos(a) * r * 0.78;
      const py = y + Math.sin(a) * r * 0.78;
      shell.roundRect(px - 7, py - 5, 14, 10, 2).fill({ color: 0x8a6a3a, alpha: 0.55 * e });
      shell.roundRect(px - 7, py - 5, 14, 10, 2).stroke({ color: 0xe8d9a8, width: 1.2, alpha: 0.7 * e });
    }
  });

  await tweens.to(0.3, (t) => {
    const a = 1 - t;
    aura.alpha = a * 0.35;
    shell.alpha = a;
  });

  aura.destroy();
  shell.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
