import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type CellHit = { x: number; y: number; full: boolean };

/** Премиум: каменный столб по колонке (без windup - каст в бою). */
export async function playStonePillarVfx(
  layer: Container,
  tweens: TweenManager,
  cells: CellHit[],
  cellSize = 124,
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
    const s = new Sprite(c.full ? TEX.earthGlow() : TEX.earthCore());
    s.anchor.set(0.5);
    s.blendMode = "add";
    s.position.set(c.x, c.y);
    s.scale.set(0.12);
    glow.addChild(s);
    cores.push(s);
  }

  await tweens.to(0.75, (t) => {
    const e = easeOutCubic(t);
    column.clear();
    for (let i = 0; i < cells.length; i++) {
      const c = cells[i]!;
      const local = Math.max(0, Math.min(1, e * 1.3 - i * 0.05));
      if (local <= 0) continue;
      const w = cellSize * (c.full ? 0.34 : 0.26) * local;
      const h = cellSize * 0.48 * local;
      column.roundRect(c.x - w / 2, c.y - h * 0.75, w, h, 5).fill({
        color: 0x8a6a3a,
        alpha: (1 - local) * (c.full ? 0.5 : 0.35),
      });
      column.roundRect(c.x - w / 2, c.y - h * 0.75, w, h, 5).stroke({
        color: 0xe8d9a8,
        width: 2.5 * (1 - local) + 1,
        alpha: 1 - local,
      });
      const s = cores[i]!;
      s.scale.set((c.full ? 0.32 : 0.2) + local * 0.35);
      s.alpha = (1 - local * 0.55) * 0.9;
      s.y = c.y - local * 16;
    }
    if (cells.length >= 2) {
      const first = cells[0]!;
      const last = cells[cells.length - 1]!;
      column.moveTo(first.x, first.y).lineTo(last.x, last.y).stroke({
        color: 0xc4a06a,
        width: 3 * (1 - e) + 1,
        alpha: (1 - e) * 0.55,
      });
    }
  });

  column.destroy();
  for (const s of cores) s.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
