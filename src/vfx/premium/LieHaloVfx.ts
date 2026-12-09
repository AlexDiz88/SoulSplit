import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type Pt = { x: number; y: number };

/** Премиум: ореол лжи - кольцо ложных бликов. */
export async function playLieHaloVfx(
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

  const core = new Sprite(TEX.illusionGlow());
  core.anchor.set(0.5);
  core.position.set(anchor.x, anchor.y);
  glow.addChild(core);
  const lines = new Graphics();
  crisp.addChild(lines);
  const nodes: Sprite[] = [];
  for (const c of ringCells) {
    const s = new Sprite(TEX.illusionCore());
    s.anchor.set(0.5);
    s.blendMode = "add";
    s.position.set(c.x, c.y);
    s.scale.set(0.1);
    glow.addChild(s);
    nodes.push(s);
  }

  await tweens.to(0.45, (t) => {
    const e = easeOutCubic(t);
    core.scale.set(0.3 + e * 0.55);
    core.alpha = 0.4 + Math.sin(t * 16) * 0.2;
    lines.clear();
    for (let i = 0; i < ringCells.length; i++) {
      const c = ringCells[i]!;
      const local = Math.max(0, Math.min(1, e * 1.3 - i * 0.05));
      lines.moveTo(anchor.x, anchor.y).lineTo(c.x, c.y).stroke({
        color: 0xc9a0e8,
        width: 1.5,
        alpha: local * 0.4,
      });
      lines.circle(c.x, c.y, cellSize * 0.18 * local).stroke({
        color: 0xd8f0ff,
        width: 2,
        alpha: local * 0.8,
      });
      const n = nodes[i]!;
      n.scale.set(0.12 + local * 0.22);
      n.alpha = 0.45 + local * 0.5;
      n.rotation = t * 2 + i;
    }
  });

  screenShake?.(6, 0.12);
  onImpact?.();

  await tweens.to(0.4, (t) => {
    const e = easeOutCubic(t);
    lines.clear();
    for (let i = 0; i < ringCells.length; i++) {
      const c = ringCells[i]!;
      lines.circle(c.x, c.y, cellSize * (0.2 + e * 0.25)).stroke({
        color: i % 2 ? 0xd8f0ff : 0x8eb8d4,
        width: 2.5 * (1 - e) + 1,
        alpha: (1 - e) * 0.85,
      });
      const n = nodes[i]!;
      n.scale.set(0.35 * (1 - e * 0.3));
      n.alpha = (1 - e) * 0.9;
    }
    core.alpha = (1 - e) * 0.5;
  });

  core.destroy();
  lines.destroy();
  for (const n of nodes) n.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
