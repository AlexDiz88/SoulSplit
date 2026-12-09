import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type Pt = { x: number; y: number };

/** Премиум: призрачный эфирный выстрел со сдвоенным снарядом. */
export async function playPhantomShotVfx(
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

  const charge = new Sprite(TEX.illusionGlow());
  charge.anchor.set(0.5);
  charge.position.set(from.x, from.y);
  charge.scale.set(0.15);
  glow.addChild(charge);

  const orbit: Sprite[] = [];
  for (let i = 0; i < 10; i++) {
    const s = new Sprite(TEX.illusionCore());
    s.anchor.set(0.5);
    s.scale.set(0.1 + Math.random() * 0.08);
    glow.addChild(s);
    orbit.push(s);
  }
  const chargeRing = new Graphics();
  crisp.addChild(chargeRing);

  await tweens.to(0.32, (t) => {
    charge.alpha = 0.4 + t * 0.55;
    charge.scale.set(0.2 + t * 0.5);
    for (let i = 0; i < orbit.length; i++) {
      const a = (Math.PI * 2 * i) / orbit.length + t * 6;
      const r = 14 + t * 16;
      orbit[i]!.position.set(from.x + Math.cos(a) * r, from.y + Math.sin(a) * r);
      orbit[i]!.alpha = 0.45 + t * 0.5;
    }
    chargeRing.clear();
    chargeRing.circle(from.x, from.y, 10 + t * 20).stroke({
      color: 0xd8f0ff,
      width: 2,
      alpha: (1 - t) * 0.75,
    });
  });

  for (const s of orbit) s.destroy();
  chargeRing.destroy();
  charge.destroy();

  const bolt = new Sprite(TEX.illusionCore());
  bolt.anchor.set(0.5);
  bolt.blendMode = "add";
  glow.addChild(bolt);
  const ghost = new Sprite(TEX.illusionGlow());
  ghost.anchor.set(0.5);
  ghost.blendMode = "add";
  ghost.alpha = 0.55;
  glow.addChild(ghost);
  const trail: Sprite[] = [];
  for (let i = 0; i < 8; i++) {
    const s = new Sprite(TEX.illusionCore());
    s.anchor.set(0.5);
    s.scale.set(0.08);
    s.alpha = 0;
    glow.addChild(s);
    trail.push(s);
  }

  const dist = Math.hypot(to.x - from.x, to.y - from.y);
  const dur = Math.max(0.18, dist / 1050);
  const ang = Math.atan2(to.y - from.y, to.x - from.x);

  await tweens.to(dur, (t) => {
    const x = from.x + (to.x - from.x) * t;
    const y = from.y + (to.y - from.y) * t;
    bolt.position.set(x, y);
    bolt.rotation = ang;
    bolt.scale.set(0.28 + Math.sin(t * 28) * 0.05);
    ghost.position.set(x - Math.cos(ang) * 10, y - Math.sin(ang) * 10 + Math.sin(t * 40) * 4);
    ghost.scale.set(0.35);
    ghost.alpha = 0.35 + Math.sin(t * 20) * 0.2;
    for (let i = 0; i < trail.length; i++) {
      const u = Math.max(0, t - i * 0.04);
      const px = from.x + (to.x - from.x) * u;
      const py = from.y + (to.y - from.y) * u;
      trail[i]!.position.set(px, py);
      trail[i]!.alpha = (1 - i / trail.length) * 0.55 * (1 - t * 0.3);
      trail[i]!.scale.set(0.06 + (1 - i / trail.length) * 0.1);
    }
  });

  onImpact?.();
  screenShake?.(5, 0.1);

  bolt.destroy();
  ghost.destroy();
  for (const s of trail) s.destroy();

  const shards = new Graphics();
  crisp.addChild(shards);
  const bits: { a: number; spd: number; s: Sprite }[] = [];
  for (let i = 0; i < 14; i++) {
    const s = new Sprite(TEX.illusionCore());
    s.anchor.set(0.5);
    s.blendMode = "add";
    s.position.set(to.x, to.y);
    glow.addChild(s);
    bits.push({ a: (Math.PI * 2 * i) / 14 + Math.random() * 0.2, spd: 40 + Math.random() * 70, s });
  }

  await tweens.to(0.42, (t) => {
    const e = easeOutCubic(t);
    shards.clear();
    shards.circle(to.x, to.y, 8 + e * 28).stroke({ color: 0xd8f0ff, width: 2.5, alpha: 1 - e });
    shards.circle(to.x, to.y, 4 + e * 14).stroke({ color: 0xc9a0e8, width: 1.5, alpha: (1 - e) * 0.8 });
    for (const b of bits) {
      b.s.x = to.x + Math.cos(b.a) * b.spd * e;
      b.s.y = to.y + Math.sin(b.a) * b.spd * e;
      b.s.alpha = 1 - e;
      b.s.scale.set(0.12 * (1 - e * 0.5));
      b.s.rotation = b.a + t * 4;
    }
  });

  shards.destroy();
  for (const b of bits) b.s.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
