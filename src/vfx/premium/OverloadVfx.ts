import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

const COL = 0xefe6c8;

/** Премиум: перегрузка - заряд вокруг героя. */
export async function playOverloadVfx(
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
  glow.filters = [new BlurFilter({ strength: 2.4, quality: 2 })];
  root.addChild(glow);
  const crisp = new Container();
  root.addChild(crisp);

  const core = new Sprite(TEX.lightningGlow());
  core.anchor.set(0.5);
  core.tint = COL;
  core.position.set(x, y);
  glow.addChild(core);
  await tweens.to(0.2, (t) => {
    core.scale.set(0.35 + t * 0.85);
    core.alpha = 0.5 + t * 0.45;
  });
  screenShake?.(5, 0.1);

  const aura = new Graphics();
  crisp.addChild(aura);
  const sparks: { s: Sprite; a: number; r: number }[] = [];
  for (let i = 0; i < 12; i++) {
    const s = new Sprite(TEX.lightningCore());
    s.anchor.set(0.5);
    s.blendMode = "add";
    s.tint = COL;
    glow.addChild(s);
    sparks.push({ s, a: (Math.PI * 2 * i) / 12, r: radius * (0.5 + (i % 3) * 0.12) });
  }

  await tweens.to(0.8, (t) => {
    const e = easeOutCubic(t);
    core.scale.set(1.05 + Math.sin(t * 24) * 0.12);
    core.alpha = 0.85 * (1 - e * 0.45);
    aura.clear();
    for (let w = 0; w < 4; w++) {
      const local = Math.max(0, Math.min(1, e * 1.3 - w * 0.14));
      if (local <= 0) continue;
      aura.circle(x, y, radius * 0.28 + local * radius * 0.95).stroke({
        color: w % 2 ? COL : 0xffffff,
        width: 3.5 * (1 - local) + 1,
        alpha: (1 - local) * 0.8,
      });
    }
    for (const s of sparks) {
      const ang = s.a + t * 3.2;
      s.s.x = x + Math.cos(ang) * s.r * (0.7 + e * 0.55);
      s.s.y = y + Math.sin(ang) * s.r * (0.7 + e * 0.55) - e * 8;
      s.s.alpha = (1 - e * 0.7) * 0.95;
      s.s.scale.set(0.12 + Math.sin(t * 14 + s.a) * 0.05);
    }
  });

  core.destroy();
  aura.destroy();
  for (const s of sparks) s.s.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
