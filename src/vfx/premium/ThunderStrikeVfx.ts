import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type Pt = { x: number; y: number };

const COL = 0xefe6c8;

/** Премиум: одиночный удар молнии с неба. */
export async function playThunderStrikeVfx(
  layer: Container,
  tweens: TweenManager,
  from: Pt,
  to: Pt,
  onImpact?: () => void,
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

  const charge = new Sprite(TEX.lightningGlow());
  charge.anchor.set(0.5);
  charge.position.set(from.x, from.y);
  charge.tint = COL;
  glow.addChild(charge);

  await tweens.to(0.22, (t) => {
    charge.scale.set(0.2 + t * 0.55);
    charge.alpha = 0.45 + t * 0.5;
  });

  const bolt = new Graphics();
  crisp.addChild(bolt);
  const core = new Sprite(TEX.lightningCore());
  core.anchor.set(0.5);
  core.tint = COL;
  core.blendMode = "add";
  glow.addChild(core);

  let impactDone = false;
  await tweens.to(0.38, (t) => {
    const e = easeOutCubic(t);
    if (!impactDone && e >= 0.55) {
      impactDone = true;
      screenShake?.(10, 0.12);
      onImpact?.();
    }
    core.position.set(to.x, to.y - (1 - e) * 90);
    core.scale.set(0.35 + e * 0.4);
    core.alpha = 0.4 + e * 0.55;
    bolt.clear();
    const zig = 10 + Math.sin(e * 40) * 6;
    bolt
      .moveTo(to.x + zig * 0.2, to.y - 110)
      .lineTo(to.x - zig, to.y - 70)
      .lineTo(to.x + zig * 0.7, to.y - 35)
      .lineTo(to.x, to.y)
      .stroke({ color: COL, width: 3.5, alpha: 0.95 });
    bolt
      .moveTo(to.x + zig * 0.2, to.y - 110)
      .lineTo(to.x - zig, to.y - 70)
      .lineTo(to.x + zig * 0.7, to.y - 35)
      .lineTo(to.x, to.y)
      .stroke({ color: 0xffffff, width: 1.4, alpha: 0.85 });
    charge.alpha = (1 - e) * 0.6;
  });

  const shock = new Graphics();
  crisp.addChild(shock);
  await tweens.to(0.35, (t) => {
    const e = easeOutCubic(t);
    shock.clear();
    shock.circle(to.x, to.y, 12 + e * 42).stroke({
      color: COL,
      width: 3 * (1 - e) + 1,
      alpha: (1 - e) * 0.85,
    });
    shock.circle(to.x, to.y, 6 + e * 22).fill({ color: 0xffffff, alpha: (1 - e) * 0.35 });
    core.alpha = (1 - e) * 0.7;
    core.scale.set(0.75 + e * 0.2);
  });

  charge.destroy();
  bolt.destroy();
  core.destroy();
  shock.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
