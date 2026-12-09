import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type Pt = { x: number; y: number };

/**
 * Премиум "Дух вепря": дух бежит по столбцу снизу вверх, удар по клеткам по пути.
 * `onCellHit(index)` вызывается, когда дух достигает клетки `cells[index]`.
 */
export async function playBoarSpiritVfx(
  layer: Container,
  tweens: TweenManager,
  cells: Pt[],
  onCellHit?: (index: number) => void,
  screenShake?: (amp: number, dur: number) => void,
): Promise<void> {
  const root = new Container();
  root.eventMode = "none";
  layer.addChild(root);

  const glow = new Container();
  glow.blendMode = "add";
  glow.filters = [new BlurFilter({ strength: 1.8, quality: 2 })];
  root.addChild(glow);
  const crisp = new Container();
  root.addChild(crisp);

  if (!cells.length) {
    root.destroy({ children: true });
    return;
  }

  const start = cells[0]!;
  const body = new Sprite(TEX.goldGlow());
  body.anchor.set(0.5);
  body.tint = 0xc97838;
  body.position.set(start.x, start.y + 30);
  glow.addChild(body);

  const dust = new Graphics();
  crisp.addChild(dust);
  const path = new Graphics();
  glow.addChild(path);

  const hitFlags = cells.map(() => false);
  const duration = 0.18 + cells.length * 0.16;

  await tweens.to(duration, (t) => {
    const e = easeOutCubic(t);
    const f = e * Math.max(1, cells.length - 1);
    const i0 = Math.min(cells.length - 1, Math.floor(f));
    const i1 = Math.min(cells.length - 1, i0 + 1);
    const local = f - i0;
    const a = cells[i0]!;
    const b = cells[i1]!;
    const x = a.x + (b.x - a.x) * local;
    const y = a.y + (b.y - a.y) * local;
    body.position.set(x, y);
    body.scale.set(0.45 + Math.sin(t * 18) * 0.06);
    body.alpha = 0.85;

    path.clear();
    path.moveTo(cells[0]!.x, cells[0]!.y);
    for (let i = 1; i <= i0; i++) {
      const c = cells[i]!;
      path.lineTo(c.x, c.y);
    }
    path.lineTo(x, y);
    path.stroke({ color: 0xd08a45, width: 10, alpha: 0.35 });
    path.stroke({ color: 0xffe0b0, width: 3, alpha: 0.55 });

    dust.clear();
    dust.ellipse(x, y + 16, 18, 8).fill({ color: 0xc9a06a, alpha: 0.35 });

    for (let i = 0; i < cells.length; i++) {
      if (hitFlags[i]) continue;
      if (f >= i - 0.05) {
        hitFlags[i] = true;
        onCellHit?.(i);
        screenShake?.(4, 0.06);
      }
    }
  });

  await tweens.to(0.28, (t) => {
    body.alpha = 1 - t;
    path.alpha = 1 - t;
    dust.alpha = 1 - t;
    body.scale.set(0.5 + t * 0.4);
  });

  body.destroy();
  dust.destroy();
  path.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
