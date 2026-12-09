import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type Pt = { x: number; y: number };
const COL = 0xf0e2b0;

/** Премиум: освящающий луч - столп света с неба. */
export async function playSanctifyingRayVfx(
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
  glow.filters = [new BlurFilter({ strength: 2.3, quality: 2 })];
  root.addChild(glow);
  const crisp = new Container();
  root.addChild(crisp);

  const charge = new Sprite(TEX.lightGlow());
  charge.anchor.set(0.5);
  charge.tint = COL;
  charge.position.set(from.x, from.y);
  glow.addChild(charge);

  await tweens.to(0.18, (t) => {
    charge.scale.set(0.25 + t * 0.55);
    charge.alpha = 0.5 + t * 0.45;
  });

  const beam = new Graphics();
  crisp.addChild(beam);
  const tip = new Sprite(TEX.lightCore());
  tip.anchor.set(0.5);
  tip.tint = COL;
  tip.blendMode = "add";
  glow.addChild(tip);

  const sky = { x: to.x, y: to.y - 160 };
  await tweens.to(0.28, (t) => {
    const e = easeOutCubic(t);
    const x = sky.x + (to.x - sky.x) * e;
    const y = sky.y + (to.y - sky.y) * e;
    tip.position.set(x, y);
    tip.scale.set(0.22 + e * 0.2);
    beam.clear();
    beam.moveTo(sky.x, sky.y).lineTo(x, y).stroke({
      color: COL,
      width: 5 + e * 4,
      alpha: 0.55 + e * 0.35,
    });
    beam.moveTo(sky.x, sky.y).lineTo(x, y).stroke({
      color: 0xffffff,
      width: 1.6,
      alpha: 0.7,
    });
    charge.alpha = 0.6 * (1 - e * 0.4);
  });

  screenShake?.(7, 0.12);
  onImpact?.();

  const burst = new Graphics();
  crisp.addChild(burst);
  await tweens.to(0.45, (t) => {
    const e = easeOutCubic(t);
    tip.scale.set(0.45 * (1 - e * 0.3));
    tip.alpha = 1 - e;
    beam.alpha = 1 - e;
    burst.clear();
    burst.circle(to.x, to.y, 12 + e * 36).stroke({
      color: COL,
      width: 2.5 * (1 - e) + 1,
      alpha: (1 - e) * 0.9,
    });
    burst.circle(to.x, to.y, 8 + e * 22).stroke({
      color: 0xffffff,
      width: 1.4,
      alpha: (1 - e) * 0.7,
    });
  });

  charge.destroy();
  tip.destroy();
  beam.destroy();
  burst.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
