import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

const COL = 0xc9b896;

/** Премиум: глухой бастион - железный щит и плиты. */
export async function playIronBastionVfx(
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

  const aura = new Sprite(TEX.metalGlow());
  aura.anchor.set(0.5);
  aura.tint = COL;
  aura.position.set(x, y);
  glow.addChild(aura);

  const shell = new Graphics();
  crisp.addChild(shell);
  screenShake?.(5, 0.1);

  await tweens.to(0.55, (t) => {
    const e = easeOutCubic(t);
    aura.scale.set(0.35 + e * 0.95);
    aura.alpha = 0.55 * (1 - t * 0.25);
    shell.clear();
    const r = radius * (0.5 + e * 0.55);
    shell.circle(x, y, r).stroke({ color: COL, width: 3.8, alpha: 0.85 });
    shell.circle(x, y, r * 0.72).stroke({ color: 0xffe6a0, width: 1.8, alpha: 0.55 });
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI * 2 * i) / 6 + t * 0.2;
      const px = x + Math.cos(a) * r * 0.78;
      const py = y + Math.sin(a) * r * 0.78;
      shell.roundRect(px - 8, py - 6, 16, 12, 2).fill({ color: 0x6a5a42, alpha: 0.6 * e });
      shell.roundRect(px - 8, py - 6, 16, 12, 2).stroke({ color: COL, width: 1.4, alpha: 0.85 * e });
    }
  });

  await tweens.to(0.28, (t) => {
    const a = 1 - t;
    aura.alpha = a * 0.35;
    shell.alpha = a;
  });

  aura.destroy();
  shell.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
