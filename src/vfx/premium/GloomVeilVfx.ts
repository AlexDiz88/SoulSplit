import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type Pt = { x: number; y: number };

const DARK = 0x8a74b0;
const EDGE = 0xd4c4f0;

/** Премиум: пелена мрака - ортогональное кольцо без урона. */
export async function playGloomVeilVfx(
  layer: Container,
  tweens: TweenManager,
  anchor: Pt,
  ringCells: Pt[],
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

  const hub = new Sprite(TEX.darkGlow());
  hub.anchor.set(0.5);
  hub.tint = DARK;
  hub.position.set(anchor.x, anchor.y);
  hub.alpha = 0.35;
  glow.addChild(hub);

  const mist: Sprite[] = [];
  for (const c of ringCells) {
    const s = new Sprite(TEX.darkCore());
    s.anchor.set(0.5);
    s.tint = EDGE;
    s.position.set(c.x, c.y);
    s.scale.set(0.1);
    glow.addChild(s);
    mist.push(s);
  }
  const rings = new Graphics();
  crisp.addChild(rings);

  let impactDone = false;
  await tweens.to(0.65, (t) => {
    const e = easeOutCubic(t);
    if (!impactDone && e >= 0.45) {
      impactDone = true;
      onImpact?.();
      screenShake?.(5, 0.1);
    }
    hub.scale.set(0.25 + e * 0.55);
    hub.alpha = 0.4 * (1 - e * 0.5);
    rings.clear();
    rings.circle(anchor.x, anchor.y, cellSize * 0.18 * e).stroke({
      color: DARK,
      width: 1.5,
      alpha: (1 - e) * 0.5,
    });
    for (let i = 0; i < ringCells.length; i++) {
      const c = ringCells[i]!;
      const local = Math.max(0, Math.min(1, e * 1.25 - i * 0.08));
      mist[i]!.scale.set(0.15 + local * 0.45);
      mist[i]!.alpha = 0.35 + local * 0.5;
      rings.ellipse(c.x, c.y, cellSize * 0.28 * local, cellSize * 0.18 * local).stroke({
        color: EDGE,
        width: 2.2,
        alpha: local * 0.8,
      });
    }
  });

  await tweens.to(0.25, (t) => {
    const a = 1 - t;
    hub.alpha *= a;
    rings.alpha = a;
    for (const s of mist) s.alpha *= a;
  });

  hub.destroy();
  rings.destroy();
  for (const s of mist) s.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
