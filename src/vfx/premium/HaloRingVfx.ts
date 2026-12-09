import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type Pt = { x: number; y: number };
const COL = 0xf0e2b0;

/** Премиум: кольцо сияния - асимметричные дуги вокруг якоря. */
export async function playHaloRingVfx(
  layer: Container,
  tweens: TweenManager,
  anchor: Pt,
  ringCells: Pt[],
  cellSize = 124,
  onImpact?: () => void,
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

  const core = new Sprite(TEX.lightGlow());
  core.anchor.set(0.5);
  core.tint = COL;
  core.position.set(anchor.x, anchor.y);
  glow.addChild(core);

  const lines = new Graphics();
  crisp.addChild(lines);
  const nodes: Sprite[] = [];
  for (const c of ringCells) {
    const s = new Sprite(TEX.lightCore());
    s.anchor.set(0.5);
    s.tint = COL;
    s.blendMode = "add";
    s.position.set(c.x, c.y);
    s.scale.set(0.1);
    glow.addChild(s);
    nodes.push(s);
  }

  await tweens.to(0.42, (t) => {
    const e = easeOutCubic(t);
    core.scale.set(0.28 + e * 0.5);
    core.alpha = 0.4 + Math.sin(t * 14) * 0.2;
    lines.clear();
    for (let i = 0; i < ringCells.length; i++) {
      const c = ringCells[i]!;
      const local = Math.max(0, Math.min(1, e * 1.35 - i * 0.07));
      lines.moveTo(anchor.x, anchor.y).lineTo(c.x, c.y).stroke({
        color: COL,
        width: 1.8,
        alpha: local * 0.45,
      });
      lines.circle(c.x, c.y, cellSize * 0.2 * local).stroke({
        color: 0xffffff,
        width: 2,
        alpha: local * 0.85,
      });
      const n = nodes[i]!;
      n.scale.set(0.14 + local * 0.24);
      n.alpha = 0.5 + local * 0.45;
      n.rotation = t * 2.2 + i;
    }
  });

  screenShake?.(6, 0.12);
  onImpact?.();

  await tweens.to(0.4, (t) => {
    const e = easeOutCubic(t);
    lines.clear();
    for (let i = 0; i < ringCells.length; i++) {
      const c = ringCells[i]!;
      lines.circle(c.x, c.y, cellSize * (0.2 + e * 0.28)).stroke({
        color: i % 2 ? COL : 0xffffff,
        width: 2.4 * (1 - e) + 1,
        alpha: (1 - e) * 0.85,
      });
      nodes[i]!.alpha = (1 - e) * 0.7;
    }
    core.alpha = (1 - e) * 0.55;
  });

  core.destroy();
  lines.destroy();
  for (const n of nodes) n.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
