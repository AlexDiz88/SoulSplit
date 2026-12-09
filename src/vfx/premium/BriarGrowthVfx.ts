import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type Pt = { x: number; y: number };

const COL = 0x6aaa62;
const HOT = 0xb8e0a0;

/** Премиум: всход колючей поросли на клетках узора. */
export async function playBriarGrowthVfx(
  layer: Container,
  tweens: TweenManager,
  anchor: Pt,
  cells: Pt[],
  cellSize = 124,
  onReady?: () => void,
): Promise<void> {
  const root = new Container();
  root.eventMode = "none";
  layer.addChild(root);
  const glow = new Container();
  glow.blendMode = "add";
  glow.filters = [new BlurFilter({ strength: 1.8, quality: 2 })];
  root.addChild(glow);
  const crisp = new Graphics();
  root.addChild(crisp);

  const mark = new Sprite(TEX.natureGlow());
  mark.anchor.set(0.5);
  mark.position.set(anchor.x, anchor.y);
  mark.alpha = 0.35;
  glow.addChild(mark);

  const sprouts = cells.map((p) => {
    const s = new Sprite(TEX.natureCore());
    s.anchor.set(0.5);
    s.position.set(p.x, p.y);
    s.alpha = 0;
    glow.addChild(s);
    return s;
  });

  let ready = false;
  await tweens.to(0.55, (t) => {
    const e = easeOutCubic(t);
    if (!ready && e >= 0.5) {
      ready = true;
      onReady?.();
    }
    mark.scale.set(0.2 + e * 0.4);
    mark.alpha = 0.35 * (1 - e * 0.6);
    crisp.clear();
    for (let i = 0; i < cells.length; i++) {
      const p = cells[i]!;
      const local = Math.max(0, Math.min(1, e * 1.35 - i * 0.1));
      sprouts[i]!.alpha = local * 0.8;
      sprouts[i]!.scale.set(0.18 + local * 0.4);
      crisp.ellipse(p.x, p.y + 6, cellSize * 0.28 * local, cellSize * 0.14 * local).fill({
        color: 0x2a4a28,
        alpha: 0.45 * local,
      });
      crisp.ellipse(p.x, p.y + 6, cellSize * 0.28 * local, cellSize * 0.14 * local).stroke({
        color: COL,
        width: 2,
        alpha: 0.7 * local,
      });
      for (let k = 0; k < 4; k++) {
        const a = (Math.PI * 2 * k) / 4 + t * 2;
        crisp
          .moveTo(p.x, p.y)
          .lineTo(p.x + Math.cos(a) * (8 + local * 14), p.y + Math.sin(a) * (8 + local * 14))
          .stroke({ color: HOT, width: 1.8, alpha: local * 0.85 });
      }
    }
  });

  await tweens.to(0.18, (t) => {
    for (const s of sprouts) s.alpha *= 1 - t;
    mark.alpha *= 1 - t;
    crisp.alpha = 1 - t;
  });
  root.destroy({ children: true });
}
