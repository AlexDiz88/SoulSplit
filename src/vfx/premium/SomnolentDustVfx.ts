import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type Pt = { x: number; y: number };

/** Премиум: дремотная пыль по всем врагам. */
export async function playSomnolentDustVfx(
  layer: Container,
  tweens: TweenManager,
  origin: Pt,
  targets: Pt[],
  screenShake?: (amp: number, dur: number) => void,
): Promise<void> {
  const root = new Container();
  root.eventMode = "none";
  layer.addChild(root);

  const glow = new Container();
  glow.blendMode = "add";
  glow.filters = [new BlurFilter({ strength: 2.5, quality: 2 })];
  root.addChild(glow);
  const crisp = new Container();
  root.addChild(crisp);

  const burst = new Sprite(TEX.acidGlow());
  burst.anchor.set(0.5);
  burst.tint = 0xb8a0d8;
  burst.position.set(origin.x, origin.y);
  glow.addChild(burst);

  await tweens.to(0.2, (t) => {
    burst.scale.set(0.4 + t * 0.9);
    burst.alpha = 0.5 + t * 0.45;
  });

  screenShake?.(5, 0.1);

  type Mote = { s: Sprite; ox: number; oy: number; vx: number; vy: number; life: number; max: number };
  const motes: Mote[] = [];
  for (let i = 0; i < 36; i++) {
    const s = new Sprite(i % 3 === 0 ? TEX.smoke() : TEX.acidCore());
    s.anchor.set(0.5);
    s.blendMode = "add";
    s.tint = i % 2 ? 0xc8b0e8 : 0xa8d070;
    s.scale.set(0.1 + Math.random() * 0.18);
    s.position.set(origin.x, origin.y);
    glow.addChild(s);
    const ang = Math.random() * Math.PI * 2;
    const spd = 40 + Math.random() * 120;
    motes.push({
      s,
      ox: origin.x,
      oy: origin.y,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd - 20,
      life: 0,
      max: 0.55 + Math.random() * 0.4,
    });
  }

  const waves = new Graphics();
  crisp.addChild(waves);

  await tweens.to(0.9, (t) => {
    const e = easeOutCubic(t);
    burst.scale.set(1.3 + e * 1.4);
    burst.alpha = (1 - e) * 0.7;
    const dt = 1 / 60;
    for (const m of motes) {
      m.life += dt;
      const lt = Math.min(1, m.life / m.max);
      m.s.x = m.ox + m.vx * lt;
      m.s.y = m.oy + m.vy * lt + 30 * lt * lt;
      m.s.alpha = (1 - lt) * 0.85;
      m.s.rotation += 0.04;
    }
    waves.clear();
    for (let w = 0; w < 4; w++) {
      const local = Math.max(0, Math.min(1, e * 1.25 - w * 0.14));
      if (local <= 0) continue;
      waves.circle(origin.x, origin.y, 20 + local * 160).stroke({
        color: w % 2 ? 0xc8b0e8 : 0x8aaa55,
        width: 4 * (1 - local) + 1,
        alpha: (1 - local) * 0.55,
      });
    }
    for (let i = 0; i < targets.length; i++) {
      const p = targets[i]!;
      const local = Math.max(0, Math.min(1, e * 1.15 - i * 0.05));
      if (local <= 0) continue;
      waves.circle(p.x, p.y, 12 + local * 20).fill({ color: 0xb098d0, alpha: (1 - local) * 0.28 });
      waves.circle(p.x, p.y, 10 + local * 16).stroke({ color: 0xe0d0f8, width: 2, alpha: (1 - local) * 0.6 });
    }
  });

  burst.destroy();
  waves.destroy();
  for (const m of motes) m.s.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
