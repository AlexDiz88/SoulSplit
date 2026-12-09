import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type Pt = { x: number; y: number };

const COL = 0xefe6c8;

/** Метка небесного гвоздя (после каста, до удара). */
export async function playSkyNailArmVfx(
  layer: Container,
  tweens: TweenManager,
  target: Pt,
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

  const mark = new Sprite(TEX.lightningGlow());
  mark.anchor.set(0.5);
  mark.tint = COL;
  mark.position.set(target.x, target.y - 40);
  glow.addChild(mark);
  const ring = new Graphics();
  crisp.addChild(ring);

  await tweens.to(0.4, (t) => {
    const e = easeOutCubic(t);
    mark.scale.set(0.25 + e * 0.35);
    mark.alpha = 0.7;
    ring.clear();
    ring.circle(target.x, target.y, 14 + e * 10).stroke({
      color: COL,
      width: 2,
      alpha: 0.7,
    });
    ring.moveTo(target.x, target.y - 70).lineTo(target.x, target.y - 18).stroke({
      color: COL,
      width: 1.5,
      alpha: 0.55,
    });
  });

  mark.destroy();
  ring.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}

/** Удар небесного гвоздя по клетке. */
export async function playSkyNailStrikeVfx(
  layer: Container,
  tweens: TweenManager,
  target: Pt,
  onImpact?: () => void,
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

  const core = new Sprite(TEX.lightningGlow());
  core.anchor.set(0.5);
  core.tint = COL;
  core.position.set(target.x, target.y - 120);
  glow.addChild(core);
  const bolt = new Graphics();
  crisp.addChild(bolt);

  let impactDone = false;
  await tweens.to(0.45, (t) => {
    const e = easeOutCubic(t);
    if (!impactDone && e >= 0.65) {
      impactDone = true;
      screenShake?.(12, 0.14);
      onImpact?.();
    }
    core.y = target.y - 120 + e * 120;
    core.scale.set(0.3 + e * 0.55);
    core.alpha = 0.5 + e * 0.45;
    const zig = 12 + Math.sin(e * 35) * 7;
    bolt.clear();
    bolt
      .moveTo(target.x + zig * 0.3, target.y - 130)
      .lineTo(target.x - zig, target.y - 80)
      .lineTo(target.x + zig * 0.8, target.y - 40)
      .lineTo(target.x, target.y)
      .stroke({ color: COL, width: 4, alpha: 0.95 });
    bolt
      .moveTo(target.x + zig * 0.3, target.y - 130)
      .lineTo(target.x - zig, target.y - 80)
      .lineTo(target.x + zig * 0.8, target.y - 40)
      .lineTo(target.x, target.y)
      .stroke({ color: 0xffffff, width: 1.5, alpha: 0.85 });
  });

  const shock = new Graphics();
  crisp.addChild(shock);
  await tweens.to(0.35, (t) => {
    const e = easeOutCubic(t);
    shock.clear();
    shock.circle(target.x, target.y, 14 + e * 48).stroke({
      color: COL,
      width: 3.5 * (1 - e),
      alpha: 1 - e,
    });
    core.alpha = (1 - e) * 0.7;
  });

  core.destroy();
  bolt.destroy();
  shock.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
