import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

const COL = 0xa3b56a;

/** Премиум: охотничий жар на герое. */
export async function playHunterFervorVfx(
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

  const core = new Sprite(TEX.huntGlow());
  core.anchor.set(0.5);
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
  for (let i = 0; i < 12; i++) {
    const s = new Sprite(TEX.huntCore());
    s.anchor.set(0.5);
    glow.addChild(s);
    sparks.push({ s, a: (Math.PI * 2 * i) / 12, r: radius * (0.55 + (i % 3) * 0.1) });
  }

  await tweens.to(0.75, (t) => {
    const e = easeOutCubic(t);
    core.scale.set(1.05 + Math.sin(t * 20) * 0.1);
    core.alpha = 0.8 * (1 - e * 0.55);
    const R = radius * (0.4 + e * 0.7);
    aura.clear();
    aura.circle(x, y, R).stroke({ color: COL, width: 3, alpha: 0.85 * (1 - e * 0.4) });
    for (let i = 0; i < 5; i++) {
      const a = (Math.PI * 2 * i) / 5 + t * 2.2;
      aura
        .moveTo(x + Math.cos(a) * R * 0.35, y + Math.sin(a) * R * 0.35)
        .lineTo(x + Math.cos(a) * R, y + Math.sin(a) * R)
        .stroke({ color: 0xd8e8a8, width: 2, alpha: (1 - e) * 0.75 });
    }
    for (const sp of sparks) {
      const ang = sp.a + t * 2.4;
      sp.s.x = x + Math.cos(ang) * sp.r * (0.6 + e * 0.55);
      sp.s.y = y + Math.sin(ang) * sp.r * (0.6 + e * 0.55);
      sp.s.alpha = (1 - e * 0.6) * 0.9;
      sp.s.scale.set(0.14);
    }
  });

  root.destroy({ children: true });
}
