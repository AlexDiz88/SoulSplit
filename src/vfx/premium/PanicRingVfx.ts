import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type Pt = { x: number; y: number };

const COL = 0xe0a0c4;

/** Премиум: кольцо паники. */
export async function playPanicRingVfx(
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

  const core = new Sprite(TEX.mindGlow());
  core.anchor.set(0.5);
  core.position.set(anchor.x, anchor.y);
  glow.addChild(core);
  const lines = new Graphics();
  crisp.addChild(lines);
  const nodes: Sprite[] = [];
  for (const c of ringCells) {
    const s = new Sprite(TEX.mindCore());
    s.anchor.set(0.5);
    s.blendMode = "add";
    s.position.set(c.x, c.y);
    s.scale.set(0.1);
    glow.addChild(s);
    nodes.push(s);
  }

  await tweens.to(0.42, (t) => {
    const e = easeOutCubic(t);
    core.scale.set(0.3 + e * 0.55);
    core.alpha = 0.4 + Math.sin(t * 16) * 0.2;
    lines.clear();
    for (let i = 0; i < ringCells.length; i++) {
      const c = ringCells[i]!;
      lines.moveTo(anchor.x, anchor.y).lineTo(c.x, c.y).stroke({
        color: COL,
        width: 1.6,
        alpha: 0.35 + e * 0.4,
      });
      nodes[i]!.scale.set(0.12 + e * 0.22);
      nodes[i]!.alpha = 0.5 + e * 0.45;
    }
    lines.circle(anchor.x, anchor.y, cellSize * 0.18 + e * cellSize * 0.22).stroke({
      color: 0xffd0e8,
      width: 2,
      alpha: 0.55 + e * 0.25,
    });
  });

  onImpact?.();
  screenShake?.(5, 0.1);

  await tweens.to(0.4, (t) => {
    const e = easeOutCubic(t);
    core.alpha = (1 - e) * 0.55;
    lines.alpha = 1 - e;
    for (const n of nodes) n.alpha = (1 - e) * 0.9;
  });

  core.destroy();
  lines.destroy();
  for (const n of nodes) n.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
