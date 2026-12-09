import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type Pt = { x: number; y: number };

/** Премиум: постановка травли (углы вокруг якоря). */
export async function playHarryingArmVfx(
  layer: Container,
  tweens: TweenManager,
  anchor: Pt,
  corners: Pt[],
  cellSize = 124,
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

  const core = new Sprite(TEX.goldGlow());
  core.anchor.set(0.5);
  core.tint = 0xd08a45;
  core.position.set(anchor.x, anchor.y);
  glow.addChild(core);
  const marks = new Graphics();
  crisp.addChild(marks);
  screenShake?.(3, 0.08);

  await tweens.to(0.5, (t) => {
    const e = easeOutCubic(t);
    core.scale.set(0.3 + e * 0.5);
    core.alpha = 0.4 + Math.sin(t * 14) * 0.2;
    marks.clear();
    for (let i = 0; i < corners.length; i++) {
      const c = corners[i]!;
      const local = Math.max(0, Math.min(1, e * 1.3 - i * 0.08));
      marks.moveTo(anchor.x, anchor.y).lineTo(c.x, c.y).stroke({
        color: 0xd08a45,
        width: 1.5,
        alpha: local * 0.45,
      });
      marks.circle(c.x, c.y, cellSize * 0.16 * local).stroke({
        color: 0xffe0b0,
        width: 2,
        alpha: local * 0.8,
      });
    }
  });

  core.destroy();
  marks.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}

/** Премиум: срыв травли по углам. */
export async function playHarryingDetonateVfx(
  layer: Container,
  tweens: TweenManager,
  anchor: Pt,
  corners: Pt[],
  cellSize = 124,
  onDetonate?: () => void,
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

  const pulse = new Sprite(TEX.goldGlow());
  pulse.anchor.set(0.5);
  pulse.tint = 0xd08a45;
  pulse.position.set(anchor.x, anchor.y);
  glow.addChild(pulse);
  await tweens.to(0.12, (t) => {
    pulse.scale.set(0.45 + t);
    pulse.alpha = 0.75;
  });
  onDetonate?.();
  screenShake?.(8, 0.14);

  const blast = new Graphics();
  crisp.addChild(blast);
  const claws: { g: Graphics; x: number; y: number; a: number }[] = [];
  for (const c of corners) {
    for (let i = 0; i < 3; i++) {
      const g = new Graphics();
      crisp.addChild(g);
      claws.push({ g, x: c.x, y: c.y, a: -0.6 + i * 0.6 });
    }
  }

  await tweens.to(0.65, (t) => {
    const e = easeOutCubic(t);
    pulse.scale.set(1.1 + e * 1.5);
    pulse.alpha = (1 - e) * 0.65;
    blast.clear();
    for (let i = 0; i < corners.length; i++) {
      const c = corners[i]!;
      const local = Math.max(0, Math.min(1, e * 1.25 - i * 0.05));
      if (local <= 0) continue;
      const r = cellSize * 0.36 * local;
      blast.circle(c.x, c.y, r).fill({ color: 0xd08a45, alpha: (1 - local) * 0.35 });
      blast.circle(c.x, c.y, r).stroke({ color: 0xffe0b0, width: 2.5 * (1 - local) + 1, alpha: 1 - local });
    }
    for (const c of claws) {
      c.g.clear();
      c.g
        .moveTo(c.x, c.y)
        .lineTo(c.x + Math.cos(c.a) * (12 + e * 28), c.y + Math.sin(c.a) * (12 + e * 28))
        .stroke({ color: 0xffe0d0, width: 2.5, alpha: 1 - e });
    }
  });

  pulse.destroy();
  blast.destroy();
  for (const c of claws) c.g.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
