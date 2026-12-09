import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type Pt = { x: number; y: number };
const COL = 0xf0e2b0;

/** Премиум: кара скверны - удар света по цели. */
export async function playBlightSmiteVfx(
  layer: Container,
  tweens: TweenManager,
  from: Pt,
  to: Pt,
  empowered: boolean,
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

  const bolt = new Sprite(TEX.lightCore());
  bolt.anchor.set(0.5);
  bolt.tint = COL;
  bolt.blendMode = "add";
  glow.addChild(bolt);
  const trail = new Graphics();
  crisp.addChild(trail);
  const dist = Math.hypot(to.x - from.x, to.y - from.y);
  const dur = Math.max(0.14, dist / 1050);

  await tweens.to(dur, (t) => {
    const x = from.x + (to.x - from.x) * t;
    const y = from.y + (to.y - from.y) * t;
    bolt.position.set(x, y);
    bolt.scale.set(0.28 + Math.sin(t * 26) * 0.06 + (empowered ? 0.08 : 0));
    bolt.rotation = Math.atan2(to.y - from.y, to.x - from.x);
    trail.clear();
    trail.moveTo(from.x, from.y).lineTo(x, y).stroke({
      color: COL,
      width: empowered ? 4.5 : 3,
      alpha: 0.45 + t * 0.35,
    });
  });

  screenShake?.(empowered ? 8 : 5, 0.11);
  onImpact?.();

  const burst = new Graphics();
  crisp.addChild(burst);
  await tweens.to(0.48, (t) => {
    const e = easeOutCubic(t);
    bolt.alpha = 1 - e;
    trail.alpha = 1 - e;
    burst.clear();
    const R = 14 + e * (empowered ? 42 : 30);
    burst.circle(to.x, to.y, R).stroke({
      color: COL,
      width: 2.6 * (1 - e) + 1,
      alpha: (1 - e) * 0.9,
    });
    if (empowered) {
      burst.circle(to.x, to.y, R * 0.55).stroke({
        color: 0xffffff,
        width: 1.6,
        alpha: (1 - e) * 0.75,
      });
    }
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI * 2 * i) / 6 + t;
      burst
        .moveTo(to.x, to.y)
        .lineTo(to.x + Math.cos(a) * R, to.y + Math.sin(a) * R)
        .stroke({ color: 0xffffff, width: 1.3, alpha: (1 - e) * 0.7 });
    }
  });

  bolt.destroy();
  trail.destroy();
  burst.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
