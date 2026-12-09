import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type Pt = { x: number; y: number };

/** Премиум: постановка заряженного кольца. */
export async function playChargedRingArmVfx(
  layer: Container,
  tweens: TweenManager,
  anchor: Pt,
  ringCells: Pt[],
  cellSize = 124,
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

  const core = new Sprite(TEX.arcaneGlow());
  core.anchor.set(0.5);
  core.position.set(anchor.x, anchor.y);
  glow.addChild(core);
  const lines = new Graphics();
  crisp.addChild(lines);
  const nodes: Sprite[] = [];
  for (let i = 0; i < ringCells.length; i++) {
    const s = new Sprite(TEX.arcaneCore());
    s.anchor.set(0.5);
    s.blendMode = "add";
    glow.addChild(s);
    nodes.push(s);
  }
  screenShake?.(3, 0.08);

  await tweens.to(0.55, (t) => {
    const e = easeOutCubic(t);
    core.scale.set(0.3 + e * 0.55);
    core.alpha = 0.4 + Math.sin(t * 16) * 0.2;
    lines.clear();
    for (let i = 0; i < ringCells.length; i++) {
      const c = ringCells[i]!;
      const local = Math.max(0, Math.min(1, e * 1.3 - i * 0.06));
      lines.moveTo(anchor.x, anchor.y).lineTo(c.x, c.y).stroke({
        color: 0xc45ad4,
        width: 1.5,
        alpha: local * 0.5,
      });
      lines.circle(c.x, c.y, cellSize * 0.18 * local).stroke({
        color: 0xe8c0ff,
        width: 2,
        alpha: local * 0.8,
      });
      const n = nodes[i]!;
      n.position.set(c.x, c.y);
      n.scale.set(0.12 + local * 0.2);
      n.alpha = 0.45 + local * 0.5;
    }
  });

  core.destroy();
  lines.destroy();
  for (const n of nodes) n.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}

/** Премиум: срыв заряженного кольца. */
export async function playChargedRingDetonateVfx(
  layer: Container,
  tweens: TweenManager,
  anchor: Pt,
  ringCells: Pt[],
  cellSize = 124,
  onDetonate?: () => void,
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

  const pulse = new Sprite(TEX.arcaneGlow());
  pulse.anchor.set(0.5);
  pulse.position.set(anchor.x, anchor.y);
  glow.addChild(pulse);
  await tweens.to(0.14, (t) => {
    pulse.scale.set(0.5 + t);
    pulse.alpha = 0.75;
  });
  onDetonate?.();
  screenShake?.(9, 0.15);

  const blast = new Graphics();
  crisp.addChild(blast);
  const sparks: { g: Graphics; x: number; y: number; vx: number; vy: number }[] = [];
  for (const c of ringCells) {
    for (let i = 0; i < 5; i++) {
      const g = new Graphics();
      const ang = Math.random() * Math.PI * 2;
      g.circle(0, 0, 2 + Math.random() * 3).fill({ color: 0xf0e0ff, alpha: 0.95 });
      crisp.addChild(g);
      sparks.push({
        g,
        x: c.x,
        y: c.y,
        vx: Math.cos(ang) * (50 + Math.random() * 90),
        vy: Math.sin(ang) * (50 + Math.random() * 90),
      });
    }
  }

  await tweens.to(0.7, (t) => {
    const e = easeOutCubic(t);
    pulse.scale.set(1.2 + e * 1.8);
    pulse.alpha = (1 - e) * 0.65;
    blast.clear();
    for (let i = 0; i < ringCells.length; i++) {
      const c = ringCells[i]!;
      const local = Math.max(0, Math.min(1, e * 1.2 - i * 0.04));
      if (local <= 0) continue;
      const r = cellSize * 0.38 * local;
      blast.circle(c.x, c.y, r).fill({ color: 0xc45ad4, alpha: (1 - local) * 0.42 });
      blast.circle(c.x, c.y, r).stroke({ color: 0xf4e8ff, width: 3 * (1 - local) + 1, alpha: 1 - local });
    }
    for (const s of sparks) {
      s.g.x = s.x + s.vx * e;
      s.g.y = s.y + s.vy * e + 25 * e * e;
      s.g.alpha = 1 - e;
    }
  });

  pulse.destroy();
  blast.destroy();
  for (const s of sparks) s.g.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
