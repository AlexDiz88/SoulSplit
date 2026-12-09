import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type CellHit = { x: number; y: number; full: boolean };

const COL = 0xefe6c8;

/** Премиум: дуговой раскол - удар в якорь и две боковые дуги. */
export async function playArcSplitVfx(
  layer: Container,
  tweens: TweenManager,
  anchor: { x: number; y: number },
  cells: CellHit[],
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

  const core = new Sprite(TEX.lightningGlow());
  core.anchor.set(0.5);
  core.tint = COL;
  core.position.set(anchor.x, anchor.y);
  glow.addChild(core);

  const arcs = new Graphics();
  crisp.addChild(arcs);
  const sparks: Sprite[] = [];
  for (const c of cells) {
    const s = new Sprite(TEX.lightningCore());
    s.anchor.set(0.5);
    s.tint = COL;
    s.blendMode = "add";
    s.position.set(c.x, c.y);
    s.scale.set(0.1);
    glow.addChild(s);
    sparks.push(s);
  }

  let impactDone = false;
  await tweens.to(0.7, (t) => {
    const e = easeOutCubic(t);
    if (!impactDone && e >= 0.35) {
      impactDone = true;
      screenShake?.(9, 0.12);
      onImpact?.();
    }
    core.scale.set(0.35 + e * 0.7);
    core.alpha = 0.85 * (1 - e * 0.4);
    arcs.clear();
    for (let i = 0; i < cells.length; i++) {
      const c = cells[i]!;
      const local = Math.max(0, Math.min(1, e * 1.35 - i * 0.08));
      if (local <= 0) continue;
      const r = cellSize * (c.full ? 0.32 : 0.24) * local;
      arcs.circle(c.x, c.y, r).stroke({
        color: COL,
        width: (c.full ? 3.5 : 2.5) * (1 - local) + 1,
        alpha: (1 - local) * 0.9,
      });
      arcs.moveTo(anchor.x, anchor.y).lineTo(c.x, c.y).stroke({
        color: 0xffffff,
        width: 2 * (1 - local) + 0.8,
        alpha: (1 - local) * 0.7,
      });
      sparks[i]!.scale.set((c.full ? 0.28 : 0.18) + local * 0.35);
      sparks[i]!.alpha = (1 - local * 0.5) * 0.95;
    }
  });

  core.destroy();
  arcs.destroy();
  for (const s of sparks) s.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
