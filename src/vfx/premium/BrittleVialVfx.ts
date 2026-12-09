import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type Pt = { x: number; y: number };

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/** Премиум: хрупкая колба + метка реагента. */
export async function playBrittleVialVfx(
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
  glow.filters = [new BlurFilter({ strength: 2.1, quality: 2 })];
  root.addChild(glow);
  const crisp = new Container();
  root.addChild(crisp);

  const vial = new Container();
  crisp.addChild(vial);
  const gGlow = new Sprite(TEX.acidGlow());
  gGlow.anchor.set(0.5);
  gGlow.tint = 0xa8d060;
  glow.addChild(gGlow);
  const body = new Graphics();
  vial.addChild(body);

  const dist = Math.hypot(to.x - from.x, to.y - from.y);
  const dur = Math.max(0.16, dist / 900);

  await tweens.to(dur, (t) => {
    const x = lerp(from.x, to.x, t);
    const y = lerp(from.y, to.y, t) - Math.sin(Math.PI * t) * 26;
    vial.position.set(x, y);
    vial.rotation = t * 8;
    gGlow.position.set(x, y);
    gGlow.scale.set(0.35 + t * 0.2);
    gGlow.alpha = 0.65;
    body.clear();
    body.roundRect(-5, -10, 10, 16, 2).fill({ color: 0xb8d878, alpha: 0.75 });
    body.roundRect(-5, -10, 10, 16, 2).stroke({ color: 0xffffff, width: 1.2, alpha: 0.85 });
    body.circle(0, -12, 3).fill({ color: 0xe8ffb0, alpha: 0.9 });
  });

  vial.destroy({ children: true });
  gGlow.destroy();

  onImpact?.();
  screenShake?.(5, 0.1);

  const shards: { g: Graphics; vx: number; vy: number; rot: number }[] = [];
  for (let i = 0; i < 12; i++) {
    const g = new Graphics();
    const ang = (Math.PI * 2 * i) / 12;
    g.moveTo(0, 0)
      .lineTo(8 + Math.random() * 8, 1)
      .lineTo(3, 4)
      .fill({ color: 0xf0ffe0, alpha: 0.95 });
    g.position.set(to.x, to.y);
    crisp.addChild(g);
    shards.push({
      g,
      vx: Math.cos(ang) * (70 + Math.random() * 90),
      vy: Math.sin(ang) * (70 + Math.random() * 90),
      rot: (Math.random() - 0.5) * 9,
    });
  }

  const mark = new Graphics();
  crisp.addChild(mark);
  const sparks: Sprite[] = [];
  for (let i = 0; i < 8; i++) {
    const s = new Sprite(TEX.acidCore());
    s.anchor.set(0.5);
    s.blendMode = "add";
    s.position.set(to.x, to.y);
    s.scale.set(0.12);
    glow.addChild(s);
    sparks.push(s);
  }

  await tweens.to(0.55, (t) => {
    const e = easeOutCubic(t);
    for (const s of shards) {
      s.g.x = to.x + s.vx * e;
      s.g.y = to.y + s.vy * e + 45 * e * e;
      s.g.rotation = s.rot * e;
      s.g.alpha = 1 - e;
    }
    mark.clear();
    const pulse = 0.7 + Math.sin(t * 20) * 0.3;
    mark.circle(to.x, to.y, 8 + e * 16).stroke({
      color: 0xc8e86a,
      width: 2.5,
      alpha: (1 - e * 0.6) * pulse,
    });
    mark.circle(to.x, to.y, 4).fill({ color: 0xe8ff90, alpha: (1 - e) * 0.7 });
    for (let i = 0; i < sparks.length; i++) {
      const s = sparks[i]!;
      const a = (Math.PI * 2 * i) / sparks.length + t * 3;
      s.x = to.x + Math.cos(a) * (12 + e * 18);
      s.y = to.y + Math.sin(a) * (12 + e * 18);
      s.alpha = (1 - e) * 0.9;
    }
  });

  mark.destroy();
  for (const s of shards) s.g.destroy();
  for (const s of sparks) s.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
