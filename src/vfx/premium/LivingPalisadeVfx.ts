import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type Pt = { x: number; y: number };

const COL = 0x6aaa62;
const WOOD = 0x7a5a38;

/** Премиум: живой частокол рвётся из земли по столбцу. */
export async function playLivingPalisadeVfx(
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
  glow.filters = [new BlurFilter({ strength: 2, quality: 2 })];
  root.addChild(glow);
  const crisp = new Graphics();
  root.addChild(crisp);

  const sprouts = cells.map((p) => {
    const s = new Sprite(TEX.natureGlow());
    s.anchor.set(0.5);
    s.position.set(p.x, p.y);
    s.alpha = 0;
    glow.addChild(s);
    return s;
  });

  let hit = false;
  await tweens.to(0.65, (t) => {
    const e = easeOutCubic(t);
    if (!hit && e >= 0.42) {
      hit = true;
      screenShake?.(8, 0.14);
      onImpact?.();
    }
    crisp.clear();
    for (let i = 0; i < cells.length; i++) {
      const p = cells[i]!;
      const local = Math.max(0, Math.min(1, e * 1.35 - i * 0.08));
      sprouts[i]!.alpha = local * 0.75;
      sprouts[i]!.scale.set(0.2 + local * 0.55);
      const h = cellSize * 0.55 * local;
      const w = cellSize * 0.22;
      crisp.roundRect(p.x - w / 2, p.y - h * 0.9, w, h, 3).fill({
        color: WOOD,
        alpha: 0.35 + local * 0.35,
      });
      crisp.roundRect(p.x - w / 2, p.y - h * 0.9, w, h, 3).stroke({
        color: COL,
        width: 2.2,
        alpha: 0.5 + local * 0.4,
      });
      for (let k = -1; k <= 1; k++) {
        crisp
          .moveTo(p.x + k * 8, p.y - h * 0.2)
          .lineTo(p.x + k * 14, p.y - h * 0.55)
          .stroke({ color: COL, width: 1.8, alpha: local * 0.8 });
      }
    }
  });

  await tweens.to(0.2, (t) => {
    for (const s of sprouts) s.alpha *= 1 - t;
    crisp.alpha = 1 - t;
  });
  root.destroy({ children: true });
}
