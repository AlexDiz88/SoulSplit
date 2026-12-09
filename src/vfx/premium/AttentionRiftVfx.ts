import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type Pt = { x: number; y: number };

const COL = 0xe0a0c4;

/** Премиум: раскол внимания по диагонали. */
export async function playAttentionRiftVfx(
  layer: Container,
  tweens: TweenManager,
  cells: Pt[],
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

  const line = new Graphics();
  crisp.addChild(line);
  const nodes: Sprite[] = [];
  for (const c of cells) {
    const s = new Sprite(TEX.mindCore());
    s.anchor.set(0.5);
    s.blendMode = "add";
    s.position.set(c.x, c.y);
    s.scale.set(0.08);
    glow.addChild(s);
    nodes.push(s);
  }

  await tweens.to(0.38, (t) => {
    const e = easeOutCubic(t);
    line.clear();
    if (cells.length >= 2) {
      const first = cells[0]!;
      const last = cells[cells.length - 1]!;
      line.moveTo(first.x, first.y).lineTo(last.x, last.y).stroke({
        color: COL,
        width: 2.4 + e * 1.5,
        alpha: 0.45 + e * 0.45,
      });
    }
    for (let i = 0; i < cells.length; i++) {
      const c = cells[i]!;
      line.circle(c.x, c.y, cellSize * 0.12 + e * cellSize * 0.16).stroke({
        color: 0xffd0e8,
        width: 2,
        alpha: 0.5 + e * 0.4,
      });
      nodes[i]!.scale.set(0.12 + e * 0.2);
      nodes[i]!.alpha = 0.55 + e * 0.4;
    }
  });

  onImpact?.();
  screenShake?.(5, 0.09);

  await tweens.to(0.36, (t) => {
    const e = easeOutCubic(t);
    line.alpha = 1 - e;
    for (const n of nodes) n.alpha = (1 - e) * 0.9;
  });

  line.destroy();
  for (const n of nodes) n.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
