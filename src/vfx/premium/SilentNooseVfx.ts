import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type Pt = { x: number; y: number };
const COL = 0xa3b56a;

/** Премиум: постановка тихой петли. */
export async function playSilentNooseArmVfx(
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
  glow.filters = [new BlurFilter({ strength: 2.2, quality: 2 })];
  root.addChild(glow);
  const crisp = new Container();
  root.addChild(crisp);

  const core = new Sprite(TEX.huntGlow());
  core.anchor.set(0.5);
  core.position.set(anchor.x, anchor.y);
  glow.addChild(core);

  const lines = new Graphics();
  crisp.addChild(lines);
  const nodes: Sprite[] = [];
  for (const c of corners) {
    const s = new Sprite(TEX.huntCore());
    s.anchor.set(0.5);
    s.position.set(c.x, c.y);
    s.scale.set(0.1);
    glow.addChild(s);
    nodes.push(s);
  }

  screenShake?.(3, 0.08);

  await tweens.to(0.55, (t) => {
    const e = easeOutCubic(t);
    core.scale.set(0.3 + e * 0.55);
    core.alpha = 0.35 + Math.sin(t * 16) * 0.2;
    lines.clear();
    for (let i = 0; i < corners.length; i++) {
      const c = corners[i]!;
      const local = Math.max(0, Math.min(1, e * 1.3 - i * 0.06));
      lines.moveTo(anchor.x, anchor.y).lineTo(c.x, c.y).stroke({
        color: COL,
        width: 1.5,
        alpha: local * 0.45,
      });
      lines.circle(c.x, c.y, cellSize * 0.18 * local).stroke({
        color: 0xd8e8a8,
        width: 2,
        alpha: local * 0.75,
      });
      nodes[i]!.scale.set(0.12 + local * 0.2);
      nodes[i]!.alpha = 0.4 + local * 0.55;
    }
  });

  root.destroy({ children: true });
}

/** Премиум: срыв тихой петли. */
export async function playSilentNooseDetonateVfx(
  layer: Container,
  tweens: TweenManager,
  anchor: Pt,
  corners: Pt[],
  cellSize = 124,
  onImpact?: () => void,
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

  onImpact?.();
  screenShake?.(7, 0.13);

  const lines = new Graphics();
  crisp.addChild(lines);
  const flashes: Sprite[] = [];
  for (const c of corners) {
    const s = new Sprite(TEX.huntGlow());
    s.anchor.set(0.5);
    s.position.set(c.x, c.y);
    glow.addChild(s);
    flashes.push(s);
  }

  await tweens.to(0.48, (t) => {
    const e = easeOutCubic(t);
    lines.clear();
    for (const c of corners) {
      lines.moveTo(anchor.x, anchor.y).lineTo(c.x, c.y).stroke({
        color: COL,
        width: 2.5 * (1 - e),
        alpha: (1 - e) * 0.8,
      });
      lines.circle(c.x, c.y, cellSize * 0.15 + e * cellSize * 0.25).stroke({
        color: 0xd8e8a8,
        width: 2.5,
        alpha: (1 - e) * 0.9,
      });
    }
    for (const s of flashes) {
      s.scale.set(0.35 + e * 0.7);
      s.alpha = 0.85 * (1 - e);
    }
  });

  root.destroy({ children: true });
}
