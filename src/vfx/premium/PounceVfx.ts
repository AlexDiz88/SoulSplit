import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeInOutQuad } from "../../util/tween";
import { TEX } from "../textures";

type Pt = { x: number; y: number };

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/** Премиум "Прыжок на добычу": рывок духом → удар / оглушение. */
export async function playPounceVfx(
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
  glow.filters = [new BlurFilter({ strength: 1.7, quality: 2 })];
  root.addChild(glow);
  const crisp = new Container();
  root.addChild(crisp);

  const body = new Sprite(TEX.goldGlow());
  body.anchor.set(0.5);
  body.tint = 0xd08a45;
  body.position.set(from.x, from.y);
  glow.addChild(body);

  const trail: Graphics[] = [];
  let impactDone = false;

  await tweens.to(0.36, (t) => {
    const e = easeInOutQuad(t);
    const x = lerp(from.x, to.x, e);
    const y = lerp(from.y, to.y, e) - Math.sin(Math.PI * e) * 42;
    body.position.set(x, y);
    body.scale.set(0.35 + e * 0.35);
    body.alpha = 0.7 + e * 0.25;
    body.rotation = e * 0.4;

    if (t > 0.08) {
      const g = new Graphics();
      g.ellipse(0, 0, 10, 6).fill({ color: 0xd08a45, alpha: 0.45 });
      g.position.set(x, y + 8);
      glow.addChild(g);
      trail.push(g);
      if (trail.length > 10) trail.shift()?.destroy();
    }
    for (let i = 0; i < trail.length; i++) {
      const g = trail[i]!;
      g.alpha = (i / trail.length) * 0.5 * (1 - t * 0.3);
    }

    if (!impactDone && t > 0.78) {
      impactDone = true;
      onImpact?.();
      screenShake?.(8, 0.12);
    }
  });

  const burst = new Graphics();
  crisp.addChild(burst);
  const dust: { g: Graphics; vx: number; vy: number }[] = [];
  for (let i = 0; i < 12; i++) {
    const g = new Graphics();
    g.circle(0, 0, 2 + Math.random() * 3).fill({ color: 0xc9a06a, alpha: 0.9 });
    crisp.addChild(g);
    const a = Math.random() * Math.PI * 2;
    const spd = 40 + Math.random() * 90;
    dust.push({ g, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd - 20 });
  }

  await tweens.to(0.4, (t) => {
    const a = 1 - t;
    burst.clear();
    burst.circle(to.x, to.y, 12 + t * 28).stroke({ color: 0xffe0b0, width: 3, alpha: a * 0.8 });
    burst.circle(to.x, to.y, 6 + t * 14).fill({ color: 0xd08a45, alpha: a * 0.25 });
    body.alpha = a * 0.5;
    body.scale.set(0.7 + t * 0.4);
    for (const d of dust) {
      d.g.x = to.x + d.vx * t;
      d.g.y = to.y + d.vy * t + 50 * t * t;
      d.g.alpha = a;
    }
  });

  body.destroy();
  burst.destroy();
  for (const g of trail) g.destroy();
  for (const d of dust) d.g.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
