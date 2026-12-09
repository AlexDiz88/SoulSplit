import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type Pt = { x: number; y: number };

/** Премиум: постановка заряженного разлома. */
export async function playChargedFissureArmVfx(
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

  const core = new Sprite(TEX.earthGlow());
  core.anchor.set(0.5);
  core.position.set(anchor.x, anchor.y);
  glow.addChild(core);

  const lines = new Graphics();
  crisp.addChild(lines);
  const nodes: Sprite[] = [];
  for (const c of ringCells) {
    const s = new Sprite(TEX.earthCore());
    s.anchor.set(0.5);
    s.blendMode = "add";
    s.position.set(c.x, c.y);
    s.scale.set(0.1);
    glow.addChild(s);
    nodes.push(s);
  }

  screenShake?.(3, 0.08);

  await tweens.to(0.55, (t) => {
    const e = easeOutCubic(t);
    core.scale.set(0.28 + e * 0.55);
    core.alpha = 0.35 + Math.sin(t * 16) * 0.2;
    lines.clear();
    for (let i = 0; i < ringCells.length; i++) {
      const c = ringCells[i]!;
      const local = Math.max(0, Math.min(1, e * 1.3 - i * 0.06));
      lines.moveTo(anchor.x, anchor.y).lineTo(c.x, c.y).stroke({
        color: 0x8a6a3a,
        width: 1.5,
        alpha: local * 0.45,
      });
      lines.ellipse(c.x, c.y + 4, cellSize * 0.2 * local, cellSize * 0.12 * local).stroke({
        color: 0xe8d9a8,
        width: 2,
        alpha: local * 0.75,
      });
      const n = nodes[i]!;
      n.scale.set(0.12 + local * 0.22);
      n.alpha = 0.4 + local * 0.55;
    }
  });

  core.destroy();
  lines.destroy();
  for (const n of nodes) n.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}

/** Премиум: срыв разлома - появление полей. */
export async function playChargedFissureDetonateVfx(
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

  const pulse = new Sprite(TEX.earthGlow());
  pulse.anchor.set(0.5);
  pulse.position.set(anchor.x, anchor.y);
  glow.addChild(pulse);

  await tweens.to(0.14, (t) => {
    pulse.scale.set(0.45 + t);
    pulse.alpha = 0.7;
  });

  onDetonate?.();
  screenShake?.(9, 0.16);

  const blast = new Graphics();
  crisp.addChild(blast);
  await tweens.to(0.55, (t) => {
    const e = easeOutCubic(t);
    pulse.alpha = (1 - e) * 0.55;
    blast.clear();
    for (let i = 0; i < ringCells.length; i++) {
      const c = ringCells[i]!;
      const local = Math.max(0, Math.min(1, e * 1.35 - i * 0.05));
      if (local <= 0) continue;
      const r = cellSize * 0.32 * local;
      blast.ellipse(c.x, c.y + 6, r, r * 0.55).fill({
        color: 0x6a4a28,
        alpha: (1 - local) * 0.5,
      });
      blast.ellipse(c.x, c.y + 6, r, r * 0.55).stroke({
        color: 0xe8d9a8,
        width: 2.2 * (1 - local) + 1,
        alpha: 1 - local,
      });
    }
  });

  pulse.destroy();
  blast.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
