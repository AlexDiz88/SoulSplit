import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type Pt = { x: number; y: number };

/** Премиум: эфирный разлом - крест вокруг пустой клетки. */
export async function playEtherBreachVfx(
  layer: Container,
  tweens: TweenManager,
  anchor: Pt,
  cells: Pt[],
  cellSize = 124,
  onBurst?: () => void,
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

  const core = new Sprite(TEX.illusionGlow());
  core.anchor.set(0.5);
  core.position.set(anchor.x, anchor.y);
  glow.addChild(core);
  const arms = new Graphics();
  crisp.addChild(arms);
  const nodes: Sprite[] = [];
  for (const c of cells) {
    const s = new Sprite(TEX.illusionCore());
    s.anchor.set(0.5);
    s.position.set(c.x, c.y);
    s.scale.set(0.08);
    glow.addChild(s);
    nodes.push(s);
  }

  await tweens.to(0.28, (t) => {
    core.scale.set(0.25 + t * 0.7);
    core.alpha = 0.5 + t * 0.4;
  });

  screenShake?.(6, 0.12);
  onBurst?.();

  await tweens.to(0.55, (t) => {
    const e = easeOutCubic(t);
    arms.clear();
    for (let i = 0; i < cells.length; i++) {
      const c = cells[i]!;
      const local = Math.max(0, Math.min(1, e * 1.35 - i * 0.05));
      arms.moveTo(anchor.x, anchor.y).lineTo(c.x, c.y).stroke({
        color: 0x8eb8d4,
        width: 3.5 * (1 - local * 0.4),
        alpha: local * 0.75,
      });
      arms.circle(c.x, c.y, cellSize * 0.22 * local).stroke({
        color: 0xd8f0ff,
        width: 2.2,
        alpha: local * 0.85,
      });
      arms.circle(c.x, c.y, cellSize * 0.12 * local).fill({
        color: 0xc9a0e8,
        alpha: (1 - local) * 0.35,
      });
      const n = nodes[i]!;
      n.scale.set(0.12 + local * 0.28);
      n.alpha = 0.5 + local * 0.5;
      n.rotation = t * 3 + i;
    }
    core.scale.set(0.95 + Math.sin(t * 18) * 0.1);
    core.alpha = 0.7 * (1 - t * 0.55);
  });

  core.destroy();
  arms.destroy();
  for (const n of nodes) n.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
