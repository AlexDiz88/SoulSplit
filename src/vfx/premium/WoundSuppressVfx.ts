import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type Pt = { x: number; y: number };
const COL = 0xc9b896;

/** Премиум: подавление ран - удар и крест запрета лечения. */
export async function playWoundSuppressVfx(
  layer: Container,
  tweens: TweenManager,
  from: Pt,
  to: Pt,
  onHit?: () => void,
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

  const bolt = new Sprite(TEX.metalGlow());
  bolt.anchor.set(0.5);
  bolt.tint = COL;
  bolt.position.set(from.x, from.y);
  glow.addChild(bolt);

  await tweens.to(0.22, (t) => {
    const e = easeOutCubic(t);
    bolt.x = from.x + (to.x - from.x) * e;
    bolt.y = from.y + (to.y - from.y) * e;
    bolt.scale.set(0.25 + e * 0.55);
    bolt.alpha = 0.55 + e * 0.4;
  });

  onHit?.();
  screenShake?.(7, 0.12);

  const mark = new Graphics();
  crisp.addChild(mark);
  const ring = new Graphics();
  crisp.addChild(ring);

  await tweens.to(0.6, (t) => {
    const e = easeOutCubic(t);
    bolt.alpha = (1 - e) * 0.65;
    bolt.scale.set(0.8 + e * 0.5);
    mark.clear();
    const s = 10 + e * 18;
    mark
      .moveTo(to.x - s, to.y - s)
      .lineTo(to.x + s, to.y + s)
      .moveTo(to.x + s, to.y - s)
      .lineTo(to.x - s, to.y + s)
      .stroke({ color: 0xc45a4a, width: 3.5 * (1 - e * 0.4) + 1, alpha: 0.95 - e * 0.35 });
    mark.circle(to.x, to.y, 8 + e * 10).stroke({
      color: COL,
      width: 2,
      alpha: (1 - e) * 0.85,
    });
    ring.clear();
    ring.circle(to.x, to.y, 16 + e * 34).stroke({
      color: COL,
      width: 2.5 * (1 - e),
      alpha: 1 - e,
    });
  });

  bolt.destroy();
  mark.destroy();
  ring.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
