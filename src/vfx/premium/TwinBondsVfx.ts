import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type Pt = { x: number; y: number };
const COL = 0xa57ad4;

/** Премиум: узы двоих - снаряд и нить к соседу. */
export async function playTwinBondsVfx(
  layer: Container,
  tweens: TweenManager,
  from: Pt,
  primary: Pt,
  secondary: Pt | null,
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

  const bolt = new Sprite(TEX.witchcraftCore());
  bolt.anchor.set(0.5);
  bolt.blendMode = "add";
  glow.addChild(bolt);

  const dist = Math.hypot(primary.x - from.x, primary.y - from.y);
  const dur = Math.max(0.16, dist / 1050);

  await tweens.to(dur, (t) => {
    bolt.x = from.x + (primary.x - from.x) * t;
    bolt.y = from.y + (primary.y - from.y) * t;
    bolt.scale.set(0.28 + Math.sin(t * 26) * 0.05);
  });

  onImpact?.();
  screenShake?.(5, 0.1);

  const link = new Graphics();
  crisp.addChild(link);
  const aOrb = new Sprite(TEX.witchcraftGlow());
  aOrb.anchor.set(0.5);
  aOrb.blendMode = "add";
  aOrb.position.set(primary.x, primary.y);
  glow.addChild(aOrb);
  let bOrb: Sprite | null = null;
  if (secondary) {
    bOrb = new Sprite(TEX.witchcraftGlow());
    bOrb.anchor.set(0.5);
    bOrb.blendMode = "add";
    bOrb.position.set(secondary.x, secondary.y);
    glow.addChild(bOrb);
  }

  await tweens.to(0.7, (t) => {
    const e = easeOutCubic(t);
    bolt.alpha = 1 - e;
    aOrb.scale.set(0.35 + e * 0.35);
    aOrb.alpha = 0.75 - e * 0.4;
    if (bOrb && secondary) {
      bOrb.scale.set(0.35 + e * 0.35);
      bOrb.alpha = 0.75 - e * 0.4;
    }
    link.clear();
    link.circle(primary.x, primary.y, 10 + e * 18).stroke({
      color: COL,
      width: 2,
      alpha: 1 - e * 0.55,
    });
    if (secondary) {
      const pulse = 0.55 + Math.sin(t * 18) * 0.25;
      link.moveTo(primary.x, primary.y).lineTo(secondary.x, secondary.y).stroke({
        color: 0xe8d0ff,
        width: 2.4,
        alpha: (1 - e * 0.4) * pulse,
      });
      link.circle(secondary.x, secondary.y, 10 + e * 18).stroke({
        color: COL,
        width: 2,
        alpha: 1 - e * 0.55,
      });
    }
  });

  bolt.destroy();
  link.destroy();
  aOrb.destroy();
  bOrb?.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
