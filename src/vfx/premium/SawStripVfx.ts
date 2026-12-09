import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type Pt = { x: number; y: number };

const STEEL = 0xa8b0bc;
const BLADE = 0xd8e0ec;

/** Премиум: выезд пильной полосы по клеткам. */
export async function playSawStripVfx(
  layer: Container,
  tweens: TweenManager,
  cells: Pt[],
  cellSize = 124,
  onReady?: () => void,
): Promise<void> {
  const root = new Container();
  root.eventMode = "none";
  layer.addChild(root);
  const glow = new Container();
  glow.blendMode = "add";
  glow.filters = [new BlurFilter({ strength: 1.7, quality: 2 })];
  root.addChild(glow);
  const crisp = new Container();
  root.addChild(crisp);

  const blades = cells.map((p) => {
    const s = new Sprite(TEX.steelGlow());
    s.anchor.set(0.5);
    s.position.set(p.x, p.y);
    s.alpha = 0;
    glow.addChild(s);
    return s;
  });
  const teeth = new Graphics();
  crisp.addChild(teeth);

  let ready = false;
  await tweens.to(0.5, (t) => {
    const e = easeOutCubic(t);
    if (!ready && e >= 0.55) {
      ready = true;
      onReady?.();
    }
    teeth.clear();
    for (let i = 0; i < cells.length; i++) {
      const p = cells[i]!;
      const local = Math.max(0, Math.min(1, e * 1.3 - i * 0.12));
      blades[i]!.alpha = local * 0.7;
      blades[i]!.scale.set(0.2 + local * 0.45);
      const half = (cellSize * 0.38) * local;
      teeth
        .moveTo(p.x - half, p.y)
        .lineTo(p.x + half, p.y)
        .stroke({ color: BLADE, width: 4, alpha: 0.55 + local * 0.35 });
      for (let k = -3; k <= 3; k++) {
        const bx = p.x + k * (half / 3.5);
        teeth
          .moveTo(bx, p.y - 6)
          .lineTo(bx + 3, p.y)
          .lineTo(bx, p.y + 6)
          .stroke({ color: STEEL, width: 1.5, alpha: local * 0.8 });
      }
    }
  });

  await tweens.to(0.2, (t) => {
    for (const b of blades) b.alpha *= 1 - t;
    teeth.alpha = 1 - t;
  });
  root.destroy({ children: true });
}
