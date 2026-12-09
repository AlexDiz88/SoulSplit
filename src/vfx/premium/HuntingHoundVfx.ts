import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type Pt = { x: number; y: number };
const COL = 0xa3b56a;

/** Премиум: призыв гончей. */
export async function playHuntingHoundVfx(
  layer: Container,
  tweens: TweenManager,
  from: Pt,
  to: Pt,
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

  const wolf = new Sprite(TEX.huntGlow());
  wolf.anchor.set(0.5);
  wolf.position.set(from.x, from.y);
  glow.addChild(wolf);
  const path = new Graphics();
  crisp.addChild(path);

  await tweens.to(0.45, (t) => {
    const e = easeOutCubic(t);
    wolf.x = from.x + (to.x - from.x) * e;
    wolf.y = from.y + (to.y - from.y) * e;
    wolf.scale.set(0.25 + e * 0.55);
    wolf.alpha = 0.4 + e * 0.5;
    path.clear();
    path.moveTo(from.x, from.y).lineTo(wolf.x, wolf.y).stroke({
      color: COL,
      width: 2,
      alpha: (1 - e) * 0.55,
    });
  });

  screenShake?.(5, 0.1);
  const ring = new Graphics();
  crisp.addChild(ring);
  const paws: Sprite[] = [];
  for (let i = 0; i < 8; i++) {
    const s = new Sprite(TEX.huntCore());
    s.anchor.set(0.5);
    glow.addChild(s);
    paws.push(s);
  }

  await tweens.to(0.5, (t) => {
    const e = easeOutCubic(t);
    wolf.scale.set(0.8 + Math.sin(t * 18) * 0.08);
    wolf.alpha = 0.85 * (1 - e * 0.5);
    ring.clear();
    ring.circle(to.x, to.y, 12 + e * 28).stroke({ color: COL, width: 2.5, alpha: 1 - e });
    for (let i = 0; i < paws.length; i++) {
      const a = (Math.PI * 2 * i) / paws.length + t * 2;
      paws[i]!.x = to.x + Math.cos(a) * (18 + e * 22);
      paws[i]!.y = to.y + Math.sin(a) * (18 + e * 22);
      paws[i]!.alpha = (1 - e) * 0.9;
      paws[i]!.scale.set(0.12);
    }
  });

  root.destroy({ children: true });
}
