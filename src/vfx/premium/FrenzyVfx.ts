import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

/** Премиум: бешенство - ярость вокруг героя. */
export async function playFrenzyVfx(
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

  const core = new Sprite(TEX.goldGlow());
  core.anchor.set(0.5);
  core.tint = 0xd08a45;
  core.position.set(x, y);
  glow.addChild(core);
  await tweens.to(0.2, (t) => {
    core.scale.set(0.4 + t * 0.9);
    core.alpha = 0.5 + t * 0.45;
  });
  screenShake?.(5, 0.1);

  const aura = new Graphics();
  crisp.addChild(aura);
  const sparks: { s: Sprite; a: number; r: number }[] = [];
  for (let i = 0; i < 14; i++) {
    const s = new Sprite(i % 2 ? TEX.bloodGlow() : TEX.goldGlow());
    s.anchor.set(0.5);
    s.blendMode = "add";
    s.tint = i % 2 ? 0xc45a4a : 0xd08a45;
    glow.addChild(s);
    sparks.push({ s, a: (Math.PI * 2 * i) / 14, r: radius * (0.55 + (i % 3) * 0.1) });
  }

  await tweens.to(0.8, (t) => {
    const e = easeOutCubic(t);
    core.scale.set(1.1 + Math.sin(t * 24) * 0.12);
    core.alpha = 0.8 * (1 - e * 0.5);
    aura.clear();
    for (let w = 0; w < 4; w++) {
      const local = Math.max(0, Math.min(1, e * 1.25 - w * 0.14));
      if (local <= 0) continue;
      aura.circle(x, y, radius * 0.3 + local * radius * 0.9).stroke({
        color: w % 2 ? 0xffc080 : 0xc45a4a,
        width: 4 * (1 - local) + 1,
        alpha: (1 - local) * 0.75,
      });
    }
    for (const s of sparks) {
      const ang = s.a + t * 3;
      s.s.x = x + Math.cos(ang) * s.r * (0.7 + e * 0.5);
      s.s.y = y + Math.sin(ang) * s.r * (0.7 + e * 0.5);
      s.s.alpha = (1 - e * 0.65) * 0.9;
      s.s.scale.set(0.14 + Math.sin(t * 14 + s.a) * 0.05);
    }
  });

  core.destroy();
  aura.destroy();
  for (const s of sparks) s.s.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
