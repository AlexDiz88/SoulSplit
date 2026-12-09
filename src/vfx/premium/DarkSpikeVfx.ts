import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type Pt = { x: number; y: number };

const DARK = 0x8a74b0;
const EDGE = 0xd4c4f0;

/** Премиум: шип тьмы - заряд → снаряд → удар. */
export async function playDarkSpikeVfx(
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

  const charge = new Sprite(TEX.darkGlow());
  charge.anchor.set(0.5);
  charge.position.set(from.x, from.y);
  charge.tint = DARK;
  glow.addChild(charge);
  const orbit: Sprite[] = [];
  for (let i = 0; i < 8; i++) {
    const s = new Sprite(TEX.darkCore());
    s.anchor.set(0.5);
    s.tint = EDGE;
    glow.addChild(s);
    orbit.push(s);
  }
  await tweens.to(0.28, (t) => {
    charge.alpha = 0.45 + t * 0.5;
    charge.scale.set(0.2 + t * 0.45);
    for (let i = 0; i < orbit.length; i++) {
      const a = (Math.PI * 2 * i) / orbit.length + t * 7;
      const r = 12 + t * 14;
      orbit[i]!.position.set(from.x + Math.cos(a) * r, from.y + Math.sin(a) * r);
      orbit[i]!.scale.set(0.1 + t * 0.08);
      orbit[i]!.alpha = 0.7;
    }
  });
  charge.destroy();
  for (const s of orbit) s.destroy();

  const bolt = new Sprite(TEX.darkCore());
  bolt.anchor.set(0.5);
  bolt.tint = EDGE;
  glow.addChild(bolt);
  const trail = new Sprite(TEX.darkGlow());
  trail.anchor.set(0.5);
  trail.tint = DARK;
  glow.addChild(trail);
  const dist = Math.hypot(to.x - from.x, to.y - from.y);
  const fly = Math.max(0.14, dist / 1050);
  const ang = Math.atan2(to.y - from.y, to.x - from.x);

  await tweens.to(fly, (t) => {
    bolt.x = from.x + (to.x - from.x) * t;
    bolt.y = from.y + (to.y - from.y) * t;
    bolt.rotation = ang;
    bolt.scale.set(0.28 + Math.sin(t * 24) * 0.05, 0.18);
    trail.x = bolt.x - Math.cos(ang) * 18;
    trail.y = bolt.y - Math.sin(ang) * 18;
    trail.scale.set(0.35);
    trail.alpha = 0.45;
  });
  bolt.destroy();
  trail.destroy();

  onImpact?.();
  screenShake?.(6, 0.11);

  const spike = new Graphics();
  crisp.addChild(spike);
  const shards: Sprite[] = [];
  for (let i = 0; i < 12; i++) {
    const s = new Sprite(TEX.darkCore());
    s.anchor.set(0.5);
    s.tint = i % 2 ? EDGE : DARK;
    s.position.set(to.x, to.y);
    glow.addChild(s);
    shards.push(s);
  }
  await tweens.to(0.42, (t) => {
    const e = easeOutCubic(t);
    spike.clear();
    spike
      .moveTo(to.x, to.y - 22)
      .lineTo(to.x + 8, to.y + 4)
      .lineTo(to.x - 8, to.y + 4)
      .closePath()
      .fill({ color: EDGE, alpha: (1 - e) * 0.85 });
    spike.circle(to.x, to.y, 10 + e * 28).stroke({ color: DARK, width: 2.5, alpha: 1 - e });
    for (let i = 0; i < shards.length; i++) {
      const a = (Math.PI * 2 * i) / shards.length;
      shards[i]!.x = to.x + Math.cos(a) * (20 + e * 40);
      shards[i]!.y = to.y + Math.sin(a) * (20 + e * 40);
      shards[i]!.alpha = 1 - e;
      shards[i]!.scale.set(0.14 * (1 - e * 0.5));
    }
  });

  spike.destroy();
  for (const s of shards) s.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
