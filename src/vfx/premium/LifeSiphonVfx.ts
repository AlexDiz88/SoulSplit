import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { TEX } from "../textures";

type Pt = { x: number; y: number };

const NECRO = 0x8aaa78;
const NECRO_HOT = 0xd8f0c0;
const linear = (t: number): number => t;

/** Премиум: импульс вытягивания жизни (канал). */
export async function playLifeSiphonVfx(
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
  glow.filters = [new BlurFilter({ strength: 2, quality: 2 })];
  root.addChild(glow);
  const crisp = new Container();
  root.addChild(crisp);

  const dist = Math.hypot(to.x - from.x, to.y - from.y);
  const dur = Math.max(0.1, dist / 1600);

  const mote = new Sprite(TEX.necroCore());
  mote.anchor.set(0.5);
  mote.blendMode = "add";
  mote.scale.set(0.22);
  glow.addChild(mote);

  const trail = new Graphics();
  crisp.addChild(trail);

  await tweens.to(
    dur,
    (t) => {
      const x = to.x + (from.x - to.x) * t;
      const y = to.y + (from.y - to.y) * t;
      mote.position.set(x, y);
      mote.scale.set(0.2 + Math.sin(t * 22) * 0.05);
      mote.alpha = 0.55 + Math.sin(t * 18) * 0.25;
      trail.clear();
      trail.moveTo(to.x, to.y).lineTo(x, y).stroke({
        color: NECRO,
        width: 2.5 * (1 - t) + 1,
        alpha: 0.55 * (1 - t),
      });
    },
    { ease: linear },
  );

  onImpact?.();
  screenShake?.(3, 0.07);

  const burst = new Graphics();
  crisp.addChild(burst);
  await tweens.to(0.28, (t) => {
    burst.clear();
    const r = 8 + t * 22;
    burst.circle(from.x, from.y, r).stroke({
      color: NECRO_HOT,
      width: 2.5 * (1 - t) + 1,
      alpha: 1 - t,
    });
    mote.alpha = 1 - t;
    mote.scale.set(0.25 + t * 0.4);
  });

  mote.destroy();
  trail.destroy();
  burst.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
