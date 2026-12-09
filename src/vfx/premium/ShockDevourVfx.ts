import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type Pt = { x: number; y: number };

const COL = 0xefe6c8;

/** Премиум: пожиратель шока - снаряд, всасывающий стаки. */
export async function playShockDevourVfx(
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

  const bolt = new Sprite(TEX.lightningCore());
  bolt.anchor.set(0.5);
  bolt.tint = COL;
  bolt.blendMode = "add";
  glow.addChild(bolt);
  const trail = new Graphics();
  crisp.addChild(trail);

  const dist = Math.hypot(to.x - from.x, to.y - from.y);
  const dur = Math.max(0.2, dist / 1000);
  await tweens.to(dur, (t) => {
    const x = from.x + (to.x - from.x) * t;
    const y = from.y + (to.y - from.y) * t;
    bolt.position.set(x, y);
    bolt.scale.set(0.22 + Math.sin(t * 25) * 0.06 + (empowered ? 0.1 : 0));
    bolt.alpha = 0.9;
    trail.clear();
    trail.moveTo(from.x, from.y).lineTo(x, y).stroke({
      color: COL,
      width: empowered ? 3.5 : 2.2,
      alpha: 0.55 * (1 - t * 0.3),
    });
  });

  screenShake?.(empowered ? 11 : 7, 0.12);
  onImpact?.();

  const burst = new Graphics();
  crisp.addChild(burst);
  await tweens.to(0.4, (t) => {
    const e = easeOutCubic(t);
    burst.clear();
    for (let w = 0; w < (empowered ? 5 : 3); w++) {
      const local = Math.max(0, Math.min(1, e * 1.3 - w * 0.12));
      if (local <= 0) continue;
      burst.circle(to.x, to.y, 10 + local * (empowered ? 55 : 36)).stroke({
        color: w % 2 ? COL : 0xffffff,
        width: 3 * (1 - local) + 1,
        alpha: (1 - local) * 0.85,
      });
    }
    bolt.scale.set(0.5 * (1 - e));
    bolt.alpha = 1 - e;
  });

  bolt.destroy();
  trail.destroy();
  burst.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
