import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

const FIRE = 0xff7a3d;

/** Премиум: пламенный панцирь на герое. */
export async function playFlameCarapaceVfx(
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
  glow.filters = [new BlurFilter({ strength: 2.3, quality: 2 })];
  root.addChild(glow);
  const crisp = new Container();
  root.addChild(crisp);

  const aura = new Sprite(TEX.fireGlow());
  aura.anchor.set(0.5);
  aura.position.set(x, y);
  aura.tint = FIRE;
  glow.addChild(aura);

  const shell = new Graphics();
  crisp.addChild(shell);
  screenShake?.(4, 0.1);

  await tweens.to(0.55, (t) => {
    const e = easeOutCubic(t);
    aura.scale.set(0.35 + e * 0.95);
    aura.alpha = 0.6 * (1 - t * 0.25);
    shell.clear();
    const r = radius * (0.5 + e * 0.55);
    shell.circle(x, y, r).stroke({ color: FIRE, width: 3.5, alpha: 0.85 });
    shell.circle(x, y, r * 0.72).stroke({ color: 0xffc090, width: 1.8, alpha: 0.6 });
    for (let i = 0; i < 7; i++) {
      const a = (Math.PI * 2 * i) / 7 + t * 0.8;
      const px = x + Math.cos(a) * r * 0.78;
      const py = y + Math.sin(a) * r * 0.78;
      shell.roundRect(px - 6, py - 5, 12, 10, 2).fill({ color: FIRE, alpha: 0.55 * e });
      shell.roundRect(px - 6, py - 5, 12, 10, 2).stroke({ color: 0xffe0a8, width: 1.2, alpha: 0.75 * e });
    }
  });

  await tweens.to(0.28, (t) => {
    const a = 1 - t;
    aura.alpha = a * 0.4;
    shell.alpha = a;
  });

  aura.destroy();
  shell.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}

/** Вспышка огненного ответа панциря. */
export async function playFlameCarapaceThornsVfx(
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
  glow.filters = [new BlurFilter({ strength: 2, quality: 2 })];
  root.addChild(glow);

  const spark = new Sprite(TEX.fireCore());
  spark.anchor.set(0.5);
  spark.position.set(x, y);
  spark.tint = FIRE;
  glow.addChild(spark);

  await tweens.to(0.28, (t) => {
    const e = easeOutCubic(t);
    spark.scale.set(0.2 + e * 0.55);
    spark.alpha = 1 - e;
    spark.rotation = t * 4;
  });

  spark.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
