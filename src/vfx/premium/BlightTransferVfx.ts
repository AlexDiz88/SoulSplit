import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type Pt = { x: number; y: number };
const COL = 0xa57ad4;

/** Премиум: перенос порчи - удар и прыжок печати. */
export async function playBlightTransferVfx(
  layer: Container,
  tweens: TweenManager,
  from: Pt,
  primary: Pt,
  secondary: Pt | null,
  onPrimary?: () => void,
  onSecondary?: () => void,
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

  const bolt = new Sprite(TEX.witchcraftCore());
  bolt.anchor.set(0.5);
  bolt.blendMode = "add";
  glow.addChild(bolt);

  const dist = Math.hypot(primary.x - from.x, primary.y - from.y);
  const dur = Math.max(0.14, dist / 1100);

  await tweens.to(dur, (t) => {
    bolt.x = from.x + (primary.x - from.x) * t;
    bolt.y = from.y + (primary.y - from.y) * t;
    bolt.scale.set(0.28 + Math.sin(t * 28) * 0.05);
  });

  onPrimary?.();
  screenShake?.(5, 0.1);

  const hit = new Graphics();
  crisp.addChild(hit);

  await tweens.to(0.28, (t) => {
    const e = easeOutCubic(t);
    hit.clear();
    hit.circle(primary.x, primary.y, 8 + e * 22).stroke({
      color: COL,
      width: 2.2,
      alpha: 1 - e * 0.7,
    });
    bolt.alpha = 1 - e * 0.5;
  });

  if (secondary) {
    const seal = new Sprite(TEX.witchcraftGlow());
    seal.anchor.set(0.5);
    seal.blendMode = "add";
    seal.position.set(primary.x, primary.y);
    glow.addChild(seal);
    const arc = new Graphics();
    crisp.addChild(arc);
    const hop = Math.max(0.18, Math.hypot(secondary.x - primary.x, secondary.y - primary.y) / 900);

    await tweens.to(hop, (t) => {
      const e = easeOutCubic(t);
      seal.x = primary.x + (secondary.x - primary.x) * e;
      seal.y = primary.y + (secondary.y - primary.y) * e - Math.sin(e * Math.PI) * 28;
      seal.scale.set(0.35 + Math.sin(t * 20) * 0.06);
      arc.clear();
      arc.moveTo(primary.x, primary.y).lineTo(seal.x, seal.y).stroke({
        color: 0xe8d0ff,
        width: 2,
        alpha: 0.55,
      });
    });

    onSecondary?.();
    screenShake?.(4, 0.08);

    await tweens.to(0.4, (t) => {
      const e = easeOutCubic(t);
      seal.alpha = 1 - e;
      hit.clear();
      hit.circle(secondary.x, secondary.y, 10 + e * 24).stroke({
        color: COL,
        width: 2.4,
        alpha: 1 - e * 0.75,
      });
      arc.clear();
    });

    seal.destroy();
    arc.destroy();
  } else {
    await tweens.to(0.25, (t) => {
      bolt.alpha = 1 - t;
    });
  }

  bolt.destroy();
  hit.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
