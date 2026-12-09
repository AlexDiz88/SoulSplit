import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type CellHit = { x: number; y: number; full: boolean };

/** Премиум: ветряной столб по колонке. */
export async function playWindPillarVfx(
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

  screenShake?.(7, 0.12);
  const column = new Graphics();
  crisp.addChild(column);
  const cores: Sprite[] = [];
  for (const c of cells) {
    const s = new Sprite(c.full ? TEX.airGlow() : TEX.airCore());
    s.anchor.set(0.5);
    s.blendMode = "add";
    s.position.set(c.x, c.y);
    s.scale.set(0.15);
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
      const h = cellSize * 0.42 * local;
      column.ellipse(c.x, c.y, w, h).fill({ color: 0xa8c8dc, alpha: (1 - local) * (c.full ? 0.4 : 0.28) });
      column.ellipse(c.x, c.y, w, h).stroke({ color: 0xe8f4fc, width: 2.5 * (1 - local) + 1, alpha: 1 - local });
      const s = cores[i]!;
      s.scale.set((c.full ? 0.35 : 0.22) + local * 0.35);
      s.alpha = (1 - local * 0.55) * 0.9;
      s.y = c.y - local * 12;
    }
    if (cells.length >= 2) {
      const first = cells[0]!;
      const last = cells[cells.length - 1]!;
      column.moveTo(first.x, first.y).lineTo(last.x, last.y).stroke({
        color: 0xd5e6f0,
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
