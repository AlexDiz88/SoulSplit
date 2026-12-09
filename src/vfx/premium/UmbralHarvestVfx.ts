import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type Pt = { x: number; y: number };

const DARK = 0x8a74b0;
const EDGE = 0xd4c4f0;
const HEAL = 0x6fcf6a;

/** Премиум: теневая жатва - удар + обратный поток лечения. */
export async function playUmbralHarvestVfx(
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

  const bolt = new Sprite(TEX.darkCore());
  bolt.anchor.set(0.5);
  bolt.tint = EDGE;
  glow.addChild(bolt);
  const dist = Math.hypot(to.x - from.x, to.y - from.y);
  const fly = Math.max(0.14, dist / 1050);

  await tweens.to(fly, (t) => {
    bolt.x = from.x + (to.x - from.x) * t;
    bolt.y = from.y + (to.y - from.y) * t;
    bolt.scale.set(0.26 + Math.sin(t * 20) * 0.05);
    bolt.rotation = t * 6;
  });
  bolt.destroy();

  onImpact?.();
  screenShake?.(5, 0.1);

  const burst = new Graphics();
  crisp.addChild(burst);
  const siphon = new Sprite(TEX.darkGlow());
  siphon.anchor.set(0.5);
  siphon.tint = HEAL;
  siphon.position.set(to.x, to.y);
  glow.addChild(siphon);

  await tweens.to(0.5, (t) => {
    const e = easeOutCubic(t);
    burst.clear();
    burst.circle(to.x, to.y, 12 + e * 26).stroke({ color: DARK, width: 2.4, alpha: 1 - e });
    siphon.x = to.x + (from.x - to.x) * e;
    siphon.y = to.y + (from.y - to.y) * e;
    siphon.scale.set(0.22 + (1 - e) * 0.2);
    siphon.alpha = 0.75 * (1 - e * 0.35);
    burst
      .moveTo(to.x, to.y)
      .lineTo(siphon.x, siphon.y)
      .stroke({ color: HEAL, width: 2, alpha: (1 - e) * 0.7 });
  });

  burst.destroy();
  siphon.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
