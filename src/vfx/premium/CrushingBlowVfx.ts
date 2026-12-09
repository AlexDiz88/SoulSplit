import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutBack, easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type Pt = { x: number; y: number };
const COL = 0xc9b896;

/** Премиум: сокрушающий удар - рывок и тяжёлый металлический удар со станом. */
export async function playCrushingBlowVfx(
  layer: Container,
  tweens: TweenManager,
  from: Pt,
  to: Pt,
  onCasterLunge?: (t: number) => void,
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

  const charge = new Sprite(TEX.metalGlow());
  charge.anchor.set(0.5);
  charge.tint = COL;
  charge.position.set(from.x, from.y);
  glow.addChild(charge);

  await tweens.to(0.18, (t) => {
    charge.scale.set(0.28 + t * 0.5);
    charge.alpha = 0.45 + t * 0.5;
  });

  const ghosts: Graphics[] = [];
  for (let i = 0; i < 4; i++) {
    const g = new Graphics();
    g.roundRect(-20, -20, 40, 40, 5).stroke({ color: COL, width: 2, alpha: 0.5 });
    g.position.set(from.x, from.y);
    crisp.addChild(g);
    ghosts.push(g);
  }

  await tweens.to(0.12, (t) => {
    onCasterLunge?.(t);
    ghosts.forEach((g, i) => {
      const k = Math.max(0, t - i * 0.07);
      g.x = from.x + (to.x - from.x) * 0.4 * k;
      g.y = from.y + (to.y - from.y) * 0.4 * k;
      g.alpha = 0.4 * (1 - t);
    });
    charge.position.set(
      from.x + (to.x - from.x) * 0.45 * t,
      from.y + (to.y - from.y) * 0.45 * t,
    );
  });
  for (const g of ghosts) g.destroy();
  onCasterLunge?.(0);

  screenShake?.(14, 0.22);
  onImpact?.();
  charge.position.set(to.x, to.y);

  const impact = new Sprite(TEX.metalGlow());
  impact.anchor.set(0.5);
  impact.tint = COL;
  impact.position.set(to.x, to.y);
  glow.addChild(impact);

  const rays = new Graphics();
  crisp.addChild(rays);
  const shards: { g: Graphics; vx: number; vy: number; vr: number }[] = [];
  for (let i = 0; i < 16; i++) {
    const g = new Graphics();
    const a = (Math.PI * 2 * i) / 16;
    g.moveTo(0, 0)
      .lineTo(12 + Math.random() * 12, -1.5)
      .lineTo(6, 2)
      .fill({ color: Math.random() > 0.5 ? COL : 0xffe6a0, alpha: 0.95 });
    g.position.set(to.x, to.y);
    g.rotation = a;
    crisp.addChild(g);
    const spd = 110 + Math.random() * 160;
    shards.push({ g, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, vr: (Math.random() - 0.5) * 10 });
  }

  const stars: Graphics[] = [];
  for (let i = 0; i < 3; i++) {
    const g = new Graphics();
    g.moveTo(0, -7)
      .lineTo(2, -2)
      .lineTo(7, 0)
      .lineTo(2, 2)
      .lineTo(0, 7)
      .lineTo(-2, 2)
      .lineTo(-7, 0)
      .lineTo(-2, -2)
      .closePath()
      .fill({ color: 0xffe6a0, alpha: 0.95 });
    g.position.set(to.x + (i - 1) * 14, to.y - 36);
    crisp.addChild(g);
    stars.push(g);
  }

  await tweens.to(
    0.5,
    (t) => {
      impact.scale.set(0.4 + t * 1.7);
      impact.alpha = (1 - t) * 0.85;
      charge.alpha = (1 - t) * 0.45;
      rays.clear();
      for (let i = 0; i < 10; i++) {
        const a = (Math.PI * 2 * i) / 10;
        const len = 16 + t * 48;
        rays
          .moveTo(to.x + Math.cos(a) * 8, to.y + Math.sin(a) * 8)
          .lineTo(to.x + Math.cos(a) * len, to.y + Math.sin(a) * len)
          .stroke({ color: COL, width: 3 * (1 - t) + 0.5, alpha: 1 - t });
      }
      rays.circle(to.x, to.y, 22 + t * 42).stroke({
        color: 0xffe6a0,
        width: 3 * (1 - t),
        alpha: (1 - t) * 0.7,
      });
      for (const s of shards) {
        s.g.x = to.x + s.vx * t;
        s.g.y = to.y + s.vy * t + 50 * t * t;
        s.g.rotation += s.vr * 0.05;
        s.g.alpha = 1 - t;
      }
      stars.forEach((s, i) => {
        s.y = to.y - 36 + Math.sin(t * 12 + i) * 4 - t * 8;
        s.rotation = t * 2 + i;
        s.alpha = t < 0.7 ? 1 : 1 - (t - 0.7) / 0.3;
      });
    },
    { ease: easeOutBack },
  );

  const ring = new Graphics();
  crisp.addChild(ring);
  await tweens.to(
    0.28,
    (t) => {
      ring.clear();
      ring.circle(to.x, to.y, 18 + t * 40).stroke({
        color: 0xffe6a0,
        width: 2.5 * (1 - t),
        alpha: 1 - t,
      });
    },
    { ease: easeOutCubic },
  );

  charge.destroy();
  impact.destroy();
  rays.destroy();
  ring.destroy();
  for (const s of shards) s.g.destroy();
  for (const s of stars) s.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
