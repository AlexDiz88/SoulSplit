import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

/** Премиум: ртутный панцирь вокруг героя. */
export async function playQuicksilverShellVfx(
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
  glow.filters = [new BlurFilter({ strength: 2.3, quality: 2 })];
  root.addChild(glow);
  const crisp = new Container();
  root.addChild(crisp);

  const pool = new Sprite(TEX.mercuryGlow());
  pool.anchor.set(0.5);
  pool.position.set(x, y + radius * 0.35);
  glow.addChild(pool);

  await tweens.to(0.28, (t) => {
    pool.scale.set(0.4 + t * 0.9, 0.25 + t * 0.35);
    pool.alpha = 0.5 + t * 0.45;
  });

  screenShake?.(4, 0.1);

  const shell = new Graphics();
  crisp.addChild(shell);
  const beads: { s: Sprite; a: number; r: number }[] = [];
  for (let i = 0; i < 14; i++) {
    const s = new Sprite(TEX.mercuryGlow());
    s.anchor.set(0.5);
    s.blendMode = "add";
    s.scale.set(0.14 + Math.random() * 0.1);
    glow.addChild(s);
    beads.push({ s, a: (Math.PI * 2 * i) / 14, r: radius * (0.7 + (i % 3) * 0.08) });
  }

  await tweens.to(0.85, (t) => {
    const e = easeOutCubic(t);
    pool.alpha = (1 - e) * 0.55;
    pool.y = y + radius * 0.35 - e * radius * 0.55;
    shell.clear();
    const R = radius * (0.35 + e * 0.75);
    shell.circle(x, y, R).fill({ color: 0xa8b8c4, alpha: 0.12 + (1 - e) * 0.18 });
    shell.circle(x, y, R).stroke({ color: 0xe8f0f8, width: 3.5 * (1 - e * 0.5) + 1.2, alpha: 0.85 });
    shell.circle(x, y, R * 0.72).stroke({ color: 0x90a4b0, width: 1.5, alpha: 0.55 * (1 - e * 0.4) });
    for (let i = 0; i < 8; i++) {
      const a = (Math.PI * 2 * i) / 8 + t * 2;
      const px = x + Math.cos(a) * R * 0.92;
      const py = y + Math.sin(a) * R * 0.92;
      shell.circle(px, py, 2.5).fill({ color: 0xffffff, alpha: 0.65 * (1 - e * 0.5) });
    }
    for (const b of beads) {
      const ang = b.a + t * 1.6;
      const climb = e * radius * 0.95;
      b.s.x = x + Math.cos(ang) * b.r * (0.4 + e * 0.7);
      b.s.y = y + radius * 0.4 - climb + Math.sin(ang * 2) * 6;
      b.s.alpha = 0.75 * (1 - e * 0.55);
    }
  });

  pool.destroy();
  shell.destroy();
  for (const b of beads) b.s.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
