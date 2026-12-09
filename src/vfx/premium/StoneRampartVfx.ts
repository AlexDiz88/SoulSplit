import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type CellHit = { x: number; y: number; full: boolean };

/** Премиум: каменный вал через ряд. */
export async function playStoneRampartVfx(
  layer: Container,
  tweens: TweenManager,
  origin: { x: number; y: number },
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
  glow.filters = [new BlurFilter({ strength: 2.1, quality: 2 })];
  root.addChild(glow);
  const crisp = new Container();
  root.addChild(crisp);

  const charge = new Sprite(TEX.earthGlow());
  charge.anchor.set(0.5);
  charge.position.set(origin.x, origin.y);
  glow.addChild(charge);

  await tweens.to(0.16, (t) => {
    charge.scale.set(0.3 + t * 0.55);
    charge.alpha = 0.5 + t * 0.35;
  });

  onImpact?.();
  screenShake?.(8, 0.14);

  const wall = new Graphics();
  crisp.addChild(wall);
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

  await tweens.to(0.6, (t) => {
    const e = easeOutCubic(t);
    charge.alpha = (1 - e) * 0.5;
    wall.clear();
    for (let i = 0; i < cells.length; i++) {
      const c = cells[i]!;
      const local = Math.max(0, Math.min(1, e * 1.35 - i * 0.06));
      if (local <= 0) continue;
      const w = cellSize * (c.full ? 0.36 : 0.28) * local;
      const h = cellSize * (c.full ? 0.48 : 0.36) * local;
      wall.roundRect(c.x - w / 2, c.y - h * 0.7, w, h, 4).fill({
        color: 0x8a6a3a,
        alpha: (1 - local) * (c.full ? 0.55 : 0.4),
      });
      wall.roundRect(c.x - w / 2, c.y - h * 0.7, w, h, 4).stroke({
        color: 0xe8d9a8,
        width: 2.2 * (1 - local) + 1,
        alpha: 1 - local,
      });
      const s = cores[i]!;
      s.scale.set((c.full ? 0.3 : 0.2) + local * 0.3);
      s.alpha = (1 - local * 0.5) * 0.9;
      s.y = c.y - local * 14;
    }
  });

  charge.destroy();
  wall.destroy();
  for (const s of cores) s.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
