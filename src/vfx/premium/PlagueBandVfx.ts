import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type CellHit = { x: number; y: number; full: boolean };
const COL = 0xa57ad4;

/** Премиум: чумная полоса по ряду. */
export async function playPlagueBandVfx(
  layer: Container,
  tweens: TweenManager,
  from: { x: number; y: number },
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

  const origin = cells.find((c) => c.full) ?? cells[0]!;
  const charge = new Sprite(TEX.witchcraftGlow());
  charge.anchor.set(0.5);
  charge.position.set(from.x, from.y);
  glow.addChild(charge);

  await tweens.to(0.2, (t) => {
    charge.x = from.x + (origin.x - from.x) * t;
    charge.y = from.y + (origin.y - from.y) * t;
    charge.scale.set(0.3 + t * 0.5);
    charge.alpha = 0.5 + t * 0.4;
  });

  onImpact?.();
  screenShake?.(6, 0.12);

  const band = new Graphics();
  crisp.addChild(band);
  const mist: Sprite[] = [];
  for (const c of cells) {
    const n = c.full ? 8 : 5;
    for (let i = 0; i < n; i++) {
      const s = new Sprite(TEX.witchcraftCore());
      s.anchor.set(0.5);
      s.blendMode = "add";
      glow.addChild(s);
      mist.push(s);
      s.position.set(c.x + (Math.random() - 0.5) * 20, c.y + (Math.random() - 0.5) * 14);
    }
  }

  await tweens.to(0.72, (t) => {
    const e = easeOutCubic(t);
    charge.alpha = (1 - e) * 0.55;
    band.clear();
    for (let i = 0; i < cells.length; i++) {
      const c = cells[i]!;
      const local = Math.max(0, Math.min(1, e * 1.3 - i * 0.07));
      const w = cellSize * (c.full ? 0.48 : 0.38) * local;
      const h = cellSize * 0.28 * local;
      band.roundRect(c.x - w / 2, c.y - h / 2, w, h, 6).fill({
        color: COL,
        alpha: (1 - local) * (c.full ? 0.4 : 0.28),
      });
      band.roundRect(c.x - w / 2, c.y - h / 2, w, h, 6).stroke({
        color: 0xe8d0ff,
        width: 2,
        alpha: (1 - local) * 0.75,
      });
    }
    for (const s of mist) {
      s.y -= e * 18;
      s.alpha = (1 - e) * 0.85;
      s.scale.set(0.14 * (1 - e * 0.4));
    }
  });

  charge.destroy();
  band.destroy();
  for (const s of mist) s.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
