import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

/** Премиум "Шкура зверя": оболочка меха + шипы возврата. */
export async function playBeastHideVfx(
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
  glow.filters = [new BlurFilter({ strength: 2, quality: 2 })];
  root.addChild(glow);
  const crisp = new Container();
  root.addChild(crisp);

  const aura = new Sprite(TEX.goldGlow());
  aura.anchor.set(0.5);
  aura.tint = 0xd08a45;
  aura.position.set(x, y);
  glow.addChild(aura);

  const shell = new Graphics();
  crisp.addChild(shell);
  const spikes: Graphics[] = [];
  for (let i = 0; i < 10; i++) {
    const g = new Graphics();
    crisp.addChild(g);
    spikes.push(g);
  }

  await tweens.to(0.55, (t) => {
    const e = easeOutCubic(t);
    aura.scale.set(0.4 + e * 0.9);
    aura.alpha = 0.55 * (1 - t * 0.35);
    shell.clear();
    const r = radius * (0.55 + e * 0.55);
    shell.circle(x, y, r).stroke({ color: 0xd08a45, width: 3.5, alpha: 0.75 });
    shell.circle(x, y, r * 0.78).stroke({ color: 0xffe0b0, width: 1.8, alpha: 0.55 });
    shell.roundRect(x - r * 0.55, y - r * 0.55, r * 1.1, r * 1.1, 10).stroke({
      color: 0xc9a06a,
      width: 2,
      alpha: 0.35 + e * 0.25,
    });

    for (let i = 0; i < spikes.length; i++) {
      const g = spikes[i]!;
      const a = (Math.PI * 2 * i) / spikes.length + t * 0.4;
      const rr = r * (0.85 + Math.sin(t * 10 + i) * 0.05);
      g.clear();
      g.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr)
        .lineTo(x + Math.cos(a) * (rr + 10), y + Math.sin(a) * (rr + 10))
        .stroke({ color: 0xffe0b0, width: 2.2, alpha: 0.7 * e });
    }
  });

  await tweens.to(0.35, (t) => {
    const a = 1 - t;
    aura.alpha = a * 0.35;
    shell.alpha = a;
    for (const g of spikes) g.alpha = a;
  });

  aura.destroy();
  shell.destroy();
  for (const g of spikes) g.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}

/** Вспышка возврата урона со шкуры. */
export async function playBeastHideThornsVfx(
  layer: Container,
  tweens: TweenManager,
  x: number,
  y: number,
): Promise<void> {
  const root = new Container();
  root.eventMode = "none";
  layer.addChild(root);
  const glow = new Container();
  glow.blendMode = "add";
  glow.filters = [new BlurFilter({ strength: 1.5, quality: 2 })];
  root.addChild(glow);

  const burst = new Sprite(TEX.goldGlow());
  burst.anchor.set(0.5);
  burst.tint = 0xd08a45;
  burst.position.set(x, y);
  glow.addChild(burst);

  const g = new Graphics();
  root.addChild(g);

  await tweens.to(0.32, (t) => {
    const a = 1 - t;
    burst.scale.set(0.25 + t * 0.55);
    burst.alpha = a * 0.7;
    g.clear();
    g.circle(x, y, 8 + t * 22).stroke({ color: 0xffe0b0, width: 2.5, alpha: a });
  });

  burst.destroy();
  g.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
