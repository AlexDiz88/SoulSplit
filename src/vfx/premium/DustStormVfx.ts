import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type Pt = { x: number; y: number };

/** Премиум: пыльная буря по всему полю. */
export async function playDustStormVfx(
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
  glow.filters = [new BlurFilter({ strength: 2.4, quality: 2 })];
  root.addChild(glow);
  const crisp = new Container();
  root.addChild(crisp);

  const core = new Sprite(TEX.airGlow());
  core.anchor.set(0.5);
  core.tint = 0xc9b896;
  core.position.set(origin.x, origin.y);
  glow.addChild(core);
  screenShake?.(9, 0.16);

  type Grain = { s: Sprite; vx: number; vy: number; life: number; max: number };
  const grains: Grain[] = [];
  for (let i = 0; i < 40; i++) {
    const s = new Sprite(i % 3 === 0 ? TEX.smoke() : TEX.airCore());
    s.anchor.set(0.5);
    s.blendMode = "add";
    s.tint = i % 2 ? 0xd0c4a8 : 0xa8c8dc;
    s.position.set(origin.x, origin.y);
    s.scale.set(0.1 + Math.random() * 0.16);
    glow.addChild(s);
    const ang = Math.random() * Math.PI * 2;
    const spd = 50 + Math.random() * 140;
    grains.push({
      s,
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
    core.scale.set(1.2 + e * 1.5);
    core.alpha = (1 - e) * 0.7;
    const dt = 1 / 60;
    for (const g of grains) {
      g.life += dt;
      const lt = Math.min(1, g.life / g.max);
      g.s.x = origin.x + g.vx * lt;
      g.s.y = origin.y + g.vy * lt + 25 * lt * lt;
      g.s.alpha = (1 - lt) * 0.85;
      g.s.rotation += 0.05;
    }
    waves.clear();
    for (let w = 0; w < 4; w++) {
      const local = Math.max(0, Math.min(1, e * 1.25 - w * 0.14));
      if (local <= 0) continue;
      waves.circle(origin.x, origin.y, 24 + local * 170).stroke({
        color: w % 2 ? 0xd0c4a8 : 0xa8c8dc,
        width: 4 * (1 - local) + 1,
        alpha: (1 - local) * 0.55,
      });
    }
    for (let i = 0; i < targets.length; i++) {
      const p = targets[i]!;
      const local = Math.max(0, Math.min(1, e * 1.15 - i * 0.04));
      if (local <= 0) continue;
      waves.circle(p.x, p.y, 12 + local * 18).fill({ color: 0xc9b896, alpha: (1 - local) * 0.25 });
      waves.circle(p.x, p.y, 10 + local * 14).stroke({ color: 0xe8e0d0, width: 2, alpha: (1 - local) * 0.65 });
    }
  });

  core.destroy();
  waves.destroy();
  for (const g of grains) g.s.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
