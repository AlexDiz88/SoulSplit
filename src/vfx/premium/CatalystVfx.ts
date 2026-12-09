import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type Pt = { x: number; y: number };

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/** Премиум: катализ - вспышка катализатора в цель. */
export async function playCatalystVfx(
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
  glow.filters = [new BlurFilter({ strength: 2.6, quality: 2 })];
  root.addChild(glow);
  const crisp = new Container();
  root.addChild(crisp);

  const charge = new Sprite(TEX.goldGlow());
  charge.anchor.set(0.5);
  charge.tint = 0xc8e86a;
  charge.position.set(from.x, from.y);
  glow.addChild(charge);
  await tweens.to(0.2, (t) => {
    charge.scale.set(0.3 + t * 0.7);
    charge.alpha = 0.4 + t * 0.55;
  });

  const bolt = new Sprite(TEX.acidCore());
  bolt.anchor.set(0.5);
  bolt.blendMode = "add";
  glow.addChild(bolt);
  const trail: Sprite[] = [];
  const dist = Math.hypot(to.x - from.x, to.y - from.y);
  const dur = Math.max(0.14, dist / 980);

  await tweens.to(dur, (t) => {
    const x = lerp(from.x, to.x, t);
    const y = lerp(from.y, to.y, t);
    bolt.position.set(x, y);
    bolt.scale.set(0.35 + Math.sin(t * 30) * 0.08);
    bolt.rotation = t * 14;
    charge.alpha = (1 - t) * 0.4;
    if (Math.random() < 0.8) {
      const s = new Sprite(TEX.acidGlow());
      s.anchor.set(0.5);
      s.blendMode = "add";
      s.position.set(x, y);
      s.scale.set(0.18);
      glow.addChild(s);
      trail.push(s);
      if (trail.length > 10) trail.shift()?.destroy();
    }
    for (let i = 0; i < trail.length; i++) {
      const s = trail[i]!;
      s.alpha = (i / trail.length) * 0.55;
      s.scale.set(0.12 + (i / trail.length) * 0.12);
    }
  });

  bolt.destroy();
  charge.destroy();
  for (const s of trail) s.destroy();

  onImpact?.();
  screenShake?.(8, 0.14);

  const flash = new Graphics();
  crisp.addChild(flash);
  const sparks: { g: Graphics; vx: number; vy: number }[] = [];
  for (let i = 0; i < 18; i++) {
    const g = new Graphics();
    const ang = (Math.PI * 2 * i) / 18;
    g.moveTo(0, 0)
      .lineTo(10 + Math.random() * 10, 0)
      .stroke({ color: i % 2 ? 0xe8ff90 : 0xffe080, width: 2.2, alpha: 0.95 });
    g.position.set(to.x, to.y);
    g.rotation = ang;
    crisp.addChild(g);
    sparks.push({
      g,
      vx: Math.cos(ang) * (70 + Math.random() * 100),
      vy: Math.sin(ang) * (70 + Math.random() * 100),
    });
  }

  await tweens.to(0.5, (t) => {
    const e = easeOutCubic(t);
    flash.clear();
    flash.circle(to.x, to.y, 8 + e * 40).fill({ color: 0xc8e86a, alpha: (1 - e) * 0.5 });
    flash.circle(to.x, to.y, 4 + e * 22).fill({ color: 0xffffff, alpha: (1 - e) * 0.7 });
    for (const s of sparks) {
      s.g.x = to.x + s.vx * e;
      s.g.y = to.y + s.vy * e;
      s.g.alpha = 1 - e;
      s.g.scale.set(1 + e);
    }
  });

  flash.destroy();
  for (const s of sparks) s.g.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
