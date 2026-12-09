import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type Pt = { x: number; y: number };
const COL = 0xa3b56a;

/** Премиум: верный выстрел - чистая стрела. */
export async function playTrueShotVfx(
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

  const charge = new Sprite(TEX.huntGlow());
  charge.anchor.set(0.5);
  charge.position.set(from.x, from.y);
  glow.addChild(charge);
  await tweens.to(0.22, (t) => {
    charge.scale.set(0.2 + t * 0.45);
    charge.alpha = 0.45 + t * 0.5;
  });
  charge.destroy();

  const bolt = new Sprite(TEX.huntCore());
  bolt.anchor.set(0.5);
  bolt.blendMode = "add";
  glow.addChild(bolt);
  const trail: Sprite[] = [];
  for (let i = 0; i < 7; i++) {
    const s = new Sprite(TEX.huntCore());
    s.anchor.set(0.5);
    s.scale.set(0.08);
    s.alpha = 0;
    glow.addChild(s);
    trail.push(s);
  }
  const dist = Math.hypot(to.x - from.x, to.y - from.y);
  const dur = Math.max(0.16, dist / 1150);
  const ang = Math.atan2(to.y - from.y, to.x - from.x);

  await tweens.to(dur, (t) => {
    const x = from.x + (to.x - from.x) * t;
    const y = from.y + (to.y - from.y) * t;
    bolt.position.set(x, y);
    bolt.rotation = ang;
    bolt.scale.set(0.3 + Math.sin(t * 30) * 0.04);
    for (let i = 0; i < trail.length; i++) {
      const u = Math.max(0, t - i * 0.035);
      trail[i]!.position.set(from.x + (to.x - from.x) * u, from.y + (to.y - from.y) * u);
      trail[i]!.alpha = (1 - i / trail.length) * 0.6;
      trail[i]!.scale.set(0.06 + (1 - i / trail.length) * 0.1);
    }
  });

  onImpact?.();
  screenShake?.(5, 0.1);
  bolt.destroy();
  for (const s of trail) s.destroy();

  const burst = new Graphics();
  crisp.addChild(burst);
  const bits: { a: number; spd: number; s: Sprite }[] = [];
  for (let i = 0; i < 12; i++) {
    const s = new Sprite(TEX.huntCore());
    s.anchor.set(0.5);
    s.position.set(to.x, to.y);
    glow.addChild(s);
    bits.push({ a: (Math.PI * 2 * i) / 12, spd: 40 + Math.random() * 55, s });
  }
  await tweens.to(0.38, (t) => {
    const e = easeOutCubic(t);
    burst.clear();
    burst.circle(to.x, to.y, 6 + e * 26).stroke({ color: COL, width: 2.5, alpha: 1 - e });
    for (const b of bits) {
      b.s.x = to.x + Math.cos(b.a) * b.spd * e;
      b.s.y = to.y + Math.sin(b.a) * b.spd * e;
      b.s.alpha = 1 - e;
      b.s.scale.set(0.12 * (1 - e * 0.5));
    }
  });
  burst.destroy();
  for (const b of bits) b.s.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
