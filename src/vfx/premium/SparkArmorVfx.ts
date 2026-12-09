import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

const COL = 0xefe6c8;

/** Премиум: искровая броня - оболочка вокруг героя. */
export async function playSparkArmorVfx(
  layer: Container,
  tweens: TweenManager,
  x: number,
  y: number,
  radius = 70,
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

  const core = new Sprite(TEX.lightningGlow());
  core.anchor.set(0.5);
  core.tint = COL;
  core.position.set(x, y);
  glow.addChild(core);

  const shell = new Graphics();
  crisp.addChild(shell);
  const sparks: Sprite[] = [];
  for (let i = 0; i < 10; i++) {
    const s = new Sprite(TEX.lightningCore());
    s.anchor.set(0.5);
    s.tint = COL;
    s.blendMode = "add";
    glow.addChild(s);
    sparks.push(s);
  }

  await tweens.to(0.75, (t) => {
    const e = easeOutCubic(t);
    core.scale.set(0.4 + e * 0.7);
    core.alpha = 0.7 * (1 - e * 0.35);
    shell.clear();
    shell.circle(x, y, radius * (0.55 + e * 0.45)).stroke({
      color: COL,
      width: 3.5 * (1 - e * 0.5) + 1,
      alpha: 0.85 * (1 - e * 0.4),
    });
    shell.circle(x, y, radius * (0.35 + e * 0.25)).stroke({
      color: 0xffffff,
      width: 1.5,
      alpha: 0.55 * (1 - e * 0.5),
    });
    for (let i = 0; i < sparks.length; i++) {
      const a = (Math.PI * 2 * i) / sparks.length + t * 3;
      const r = radius * (0.55 + Math.sin(t * 10 + i) * 0.08);
      sparks[i]!.position.set(x + Math.cos(a) * r, y + Math.sin(a) * r);
      sparks[i]!.scale.set(0.12 + Math.sin(t * 12 + i) * 0.04);
      sparks[i]!.alpha = 0.85 * (1 - e * 0.35);
    }
  });

  core.destroy();
  shell.destroy();
  for (const s of sparks) s.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}

/** Вспышка отражения по атакующему. */
export async function playSparkArmorProcVfx(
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
  const crisp = new Container();
  root.addChild(crisp);

  const core = new Sprite(TEX.lightningCore());
  core.anchor.set(0.5);
  core.tint = COL;
  core.position.set(x, y);
  glow.addChild(core);
  const ring = new Graphics();
  crisp.addChild(ring);

  await tweens.to(0.35, (t) => {
    const e = easeOutCubic(t);
    core.scale.set(0.25 + e * 0.55);
    core.alpha = 1 - e;
    ring.clear();
    ring.circle(x, y, 10 + e * 36).stroke({
      color: COL,
      width: 3 * (1 - e),
      alpha: 1 - e,
    });
  });

  core.destroy();
  ring.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
