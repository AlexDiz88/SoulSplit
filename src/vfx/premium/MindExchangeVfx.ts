import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type Pt = { x: number; y: number };

const COL = 0xe0a0c4;

/** Премиум: обмен сознаний - свап двух целей. */
export async function playMindExchangeVfx(
  layer: Container,
  tweens: TweenManager,
  from: Pt,
  a: Pt,
  b: Pt,
  onSwap?: () => void,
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

  const link = new Graphics();
  crisp.addChild(link);
  const moteA = new Sprite(TEX.mindCore());
  moteA.anchor.set(0.5);
  moteA.blendMode = "add";
  glow.addChild(moteA);
  const moteB = new Sprite(TEX.mindCore());
  moteB.anchor.set(0.5);
  moteB.blendMode = "add";
  glow.addChild(moteB);
  const haze = new Sprite(TEX.mindGlow());
  haze.anchor.set(0.5);
  haze.blendMode = "add";
  haze.alpha = 0.4;
  glow.addChild(haze);

  await tweens.to(0.22, (t) => {
    const e = easeOutCubic(t);
    moteA.position.set(from.x + (a.x - from.x) * e, from.y + (a.y - from.y) * e);
    moteA.scale.set(0.2 + e * 0.1);
    moteB.position.set(from.x + (b.x - from.x) * e, from.y + (b.y - from.y) * e);
    moteB.scale.set(0.2 + e * 0.1);
    haze.position.set((a.x + b.x) / 2, (a.y + b.y) / 2);
    haze.scale.set(0.3 + e * 0.5);
  });

  onSwap?.();
  screenShake?.(7, 0.12);

  await tweens.to(0.55, (t) => {
    const e = easeOutCubic(t);
    const ax = a.x + (b.x - a.x) * e;
    const ay = a.y + (b.y - a.y) * e;
    const bx = b.x + (a.x - b.x) * e;
    const by = b.y + (a.y - b.y) * e;
    moteA.position.set(ax, ay);
    moteB.position.set(bx, by);
    moteA.alpha = 1 - e * 0.35;
    moteB.alpha = 1 - e * 0.35;
    link.clear();
    link.moveTo(ax, ay).lineTo(bx, by).stroke({
      color: COL,
      width: 2.4 * (1 - e) + 1,
      alpha: (1 - e) * 0.85,
    });
    link.circle(ax, ay, 8 + e * 16).stroke({ color: 0xffd0e8, width: 1.8, alpha: 1 - e });
    link.circle(bx, by, 8 + e * 16).stroke({ color: 0xffd0e8, width: 1.8, alpha: 1 - e });
    haze.alpha = (1 - e) * 0.45;
  });

  link.destroy();
  moteA.destroy();
  moteB.destroy();
  haze.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
