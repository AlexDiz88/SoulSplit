import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type Pt = { x: number; y: number };

/** Премиум: воздушная завеса на клетках. */
export async function playAirVeilVfx(
  layer: Container,
  tweens: TweenManager,
  cells: Pt[],
  cellSize = 124,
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

  screenShake?.(4, 0.1);
  const mist: Sprite[] = [];
  for (const c of cells) {
    const s = new Sprite(TEX.airGlow());
    s.anchor.set(0.5);
    s.position.set(c.x, c.y);
    s.scale.set(0.2);
    glow.addChild(s);
    mist.push(s);
  }
  const swirls = new Graphics();
  crisp.addChild(swirls);

  await tweens.to(0.75, (t) => {
    const e = easeOutCubic(t);
    swirls.clear();
    for (let i = 0; i < cells.length; i++) {
      const c = cells[i]!;
      const local = Math.max(0, Math.min(1, e * 1.25 - i * 0.06));
      const r = cellSize * 0.38 * local;
      swirls.circle(c.x, c.y, r).fill({ color: 0xa8c8dc, alpha: (1 - local) * 0.28 });
      swirls.circle(c.x, c.y, r).stroke({ color: 0xe0f0f8, width: 2.5 * (1 - local) + 1, alpha: 1 - local });
      const m = mist[i]!;
      m.scale.set(0.25 + local * 0.55);
      m.alpha = (1 - local * 0.55) * 0.85;
      m.rotation = t * 2 + i;
    }
  });

  swirls.destroy();
  for (const m of mist) m.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
