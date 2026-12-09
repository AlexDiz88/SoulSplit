import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

/** Премиум: эликсир оживления - глоток и орбы регенерации. */
export async function playVitalityElixirVfx(
  layer: Container,
  tweens: TweenManager,
  x: number,
  y: number,
  radius = 70,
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

  const vial = new Sprite(TEX.acidGlow());
  vial.anchor.set(0.5);
  vial.tint = 0xc8e86a;
  vial.position.set(x, y - 18);
  glow.addChild(vial);

  await tweens.to(0.28, (t) => {
    vial.scale.set(0.3 + t * 0.55);
    vial.alpha = 0.4 + t * 0.55;
    vial.y = y - 18 - t * 8;
  });

  screenShake?.(3, 0.08);

  const ring = new Graphics();
  crisp.addChild(ring);
  const orbs: { s: Sprite; a: number; r: number; spd: number }[] = [];
  for (let i = 0; i < 12; i++) {
    const s = new Sprite(i % 2 ? TEX.goldGlow() : TEX.acidCore());
    s.anchor.set(0.5);
    s.blendMode = "add";
    s.scale.set(0.18 + Math.random() * 0.12);
    glow.addChild(s);
    orbs.push({
      s,
      a: (Math.PI * 2 * i) / 12,
      r: radius * (0.35 + (i % 3) * 0.12),
      spd: 1.2 + (i % 4) * 0.35,
    });
  }

  const sparks = new Graphics();
  crisp.addChild(sparks);

  await tweens.to(0.85, (t) => {
    const e = easeOutCubic(t);
    vial.alpha = (1 - e) * 0.7;
    vial.scale.set(0.85 + Math.sin(t * 18) * 0.08);
    ring.clear();
    for (let w = 0; w < 3; w++) {
      const local = Math.max(0, Math.min(1, e * 1.3 - w * 0.18));
      if (local <= 0) continue;
      ring.circle(x, y, radius * 0.25 + local * radius * 0.85).stroke({
        color: w % 2 ? 0xe8ff90 : 0x8aaa55,
        width: 3.5 * (1 - local) + 1,
        alpha: (1 - local) * 0.75,
      });
    }
    sparks.clear();
    for (const o of orbs) {
      const ang = o.a + t * o.spd;
      const lift = e * 28;
      o.s.x = x + Math.cos(ang) * o.r * (0.7 + e * 0.45);
      o.s.y = y + Math.sin(ang) * o.r * 0.55 - lift;
      o.s.alpha = (1 - e * 0.85) * 0.95;
      o.s.scale.set(0.16 + Math.sin(t * 10 + o.a) * 0.05);
      sparks.circle(o.s.x, o.s.y, 2).fill({ color: 0xf0ffc0, alpha: (1 - e) * 0.7 });
    }
  });

  vial.destroy();
  ring.destroy();
  sparks.destroy();
  for (const o of orbs) o.s.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
