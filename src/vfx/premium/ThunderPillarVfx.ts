import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type CellHit = { x: number; y: number; full: boolean };

const COL = 0xefe6c8;

/** Премиум: громовой столб по колонке. */
export async function playThunderPillarVfx(
  layer: Container,
  tweens: TweenManager,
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
  glow.filters = [new BlurFilter({ strength: 2.3, quality: 2 })];
  root.addChild(glow);
  const crisp = new Container();
  root.addChild(crisp);

  screenShake?.(8, 0.14);
  const column = new Graphics();
  crisp.addChild(column);
  const cores: Sprite[] = [];
  for (const c of cells) {
    const s = new Sprite(c.full ? TEX.lightningGlow() : TEX.lightningCore());
    s.anchor.set(0.5);
    s.tint = COL;
    s.blendMode = "add";
    s.position.set(c.x, c.y);
    s.scale.set(0.12);
    glow.addChild(s);
    cores.push(s);
  }

  let impactDone = false;
  await tweens.to(0.75, (t) => {
    const e = easeOutCubic(t);
    if (!impactDone && e >= 0.4) {
      impactDone = true;
      onImpact?.();
    }
    column.clear();
    for (let i = 0; i < cells.length; i++) {
      const c = cells[i]!;
      const local = Math.max(0, Math.min(1, e * 1.3 - i * 0.05));
      if (local <= 0) continue;
      const w = cellSize * (c.full ? 0.3 : 0.22) * local;
      const h = cellSize * 0.55 * local;
      column.roundRect(c.x - w / 2, c.y - h * 0.85, w, h, 4).fill({
        color: COL,
        alpha: (1 - local) * (c.full ? 0.35 : 0.22),
      });
      column.roundRect(c.x - w / 2, c.y - h * 0.85, w, h, 4).stroke({
        color: 0xffffff,
        width: 2.2 * (1 - local) + 1,
        alpha: 1 - local,
      });
      const zig = Math.sin(t * 30 + i) * 4;
      column
        .moveTo(c.x + zig, c.y - h * 0.85)
        .lineTo(c.x - zig * 0.6, c.y - h * 0.4)
        .lineTo(c.x, c.y)
        .stroke({ color: COL, width: 2, alpha: (1 - local) * 0.9 });
      const s = cores[i]!;
      s.scale.set((c.full ? 0.3 : 0.18) + local * 0.35);
      s.alpha = (1 - local * 0.55) * 0.9;
      s.y = c.y - local * 18;
    }
  });

  column.destroy();
  for (const s of cores) s.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
