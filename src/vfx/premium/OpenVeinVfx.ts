import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type Pt = { x: number; y: number };
const BLOOD = 0xd45454;

/** Премиум: вскрытие жилы - снаряд крови и порез. */
export async function playOpenVeinVfx(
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

  const bolt = new Sprite(TEX.bloodGlow());
  bolt.anchor.set(0.5);
  bolt.tint = BLOOD;
  glow.addChild(bolt);
  const trail = new Sprite(TEX.bloodGlow());
  trail.anchor.set(0.5);
  trail.tint = 0xff8080;
  glow.addChild(trail);
  const dist = Math.hypot(to.x - from.x, to.y - from.y);
  const dur = Math.max(0.12, dist / 1150);

  await tweens.to(dur, (t) => {
    bolt.x = from.x + (to.x - from.x) * t;
    bolt.y = from.y + (to.y - from.y) * t;
    bolt.scale.set(0.28 + Math.sin(t * 26) * 0.05);
    bolt.rotation = Math.atan2(to.y - from.y, to.x - from.x);
    trail.x = from.x + (to.x - from.x) * Math.max(0, t - 0.08);
    trail.y = from.y + (to.y - from.y) * Math.max(0, t - 0.08);
    trail.scale.set(0.35);
    trail.alpha = 0.4;
  });
  bolt.destroy();
  trail.destroy();

  onImpact?.();
  screenShake?.(6, 0.12);

  const slash = new Graphics();
  crisp.addChild(slash);
  const bleed = new Sprite(TEX.bloodGlow());
  bleed.anchor.set(0.5);
  bleed.tint = BLOOD;
  bleed.position.set(to.x, to.y - 16);
  glow.addChild(bleed);

  await tweens.to(0.55, (t) => {
    const e = easeOutCubic(t);
    slash.clear();
    const spread = 8 + e * 28;
    slash
      .moveTo(to.x - spread, to.y - 10)
      .lineTo(to.x + spread * 0.3, to.y + 6)
      .stroke({ color: 0xff9090, width: 3.5 * (1 - e * 0.5), alpha: 1 - e * 0.3 });
    slash
      .moveTo(to.x - spread * 0.5, to.y - 22)
      .lineTo(to.x + spread, to.y + 2)
      .stroke({ color: BLOOD, width: 2.2, alpha: (1 - e) * 0.9 });
    bleed.scale.set(0.3 + e * 0.55);
    bleed.alpha = (1 - e) * 0.85;
  });

  slash.destroy();
  bleed.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
