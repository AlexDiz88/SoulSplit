import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type Pt = { x: number; y: number };

const COL = 0xe0a0c4;

/** Премиум: подчинение - захват воли цели. */
export async function playDominateVfx(
  layer: Container,
  tweens: TweenManager,
  from: Pt,
  to: Pt,
  onImpact?: () => void,
  screenShake?: (amp: number, dur: number) => void,
): Promise<void> {
  const root = new Container();
  root.eventMode = "none";
  layer.addChild(root);
  const glow = new Container();
  glow.blendMode = "add";
  glow.filters = [new BlurFilter({ strength: 2.4, quality: 2 })];
  root.addChild(glow);
  const crisp = new Container();
  root.addChild(crisp);

  const tether = new Graphics();
  crisp.addChild(tether);
  const eye = new Sprite(TEX.mindCore());
  eye.anchor.set(0.5);
  eye.blendMode = "add";
  glow.addChild(eye);
  const haze = new Sprite(TEX.mindGlow());
  haze.anchor.set(0.5);
  haze.blendMode = "add";
  glow.addChild(haze);

  await tweens.to(0.28, (t) => {
    const e = easeOutCubic(t);
    const x = from.x + (to.x - from.x) * e;
    const y = from.y + (to.y - from.y) * e;
    eye.position.set(x, y);
    eye.scale.set(0.22 + e * 0.18);
    haze.position.set(x, y);
    haze.scale.set(0.35 + e * 0.3);
    haze.alpha = 0.35 + e * 0.35;
    tether.clear();
    tether.moveTo(from.x, from.y).lineTo(x, y).stroke({
      color: COL,
      width: 2.2,
      alpha: 0.55 + e * 0.35,
    });
  });

  onImpact?.();
  screenShake?.(5, 0.1);

  const crown = new Graphics();
  crisp.addChild(crown);
  const orbs: Sprite[] = [];
  for (let i = 0; i < 6; i++) {
    const s = new Sprite(TEX.mindCore());
    s.anchor.set(0.5);
    s.blendMode = "add";
    glow.addChild(s);
    orbs.push(s);
  }

  await tweens.to(0.55, (t) => {
    const e = easeOutCubic(t);
    crown.clear();
    crown.circle(to.x, to.y, 12 + e * 22).stroke({ color: COL, width: 2.4, alpha: 1 - e * 0.65 });
    crown.circle(to.x, to.y, 6 + e * 10).stroke({ color: 0xffe0f0, width: 1.5, alpha: 0.85 - e * 0.5 });
    eye.alpha = 1 - e * 0.4;
    haze.alpha = (1 - e) * 0.55;
    for (let i = 0; i < orbs.length; i++) {
      const a = (Math.PI * 2 * i) / orbs.length + t * 2.5;
      const r = 14 + e * 26;
      orbs[i]!.position.set(to.x + Math.cos(a) * r, to.y + Math.sin(a) * r);
      orbs[i]!.scale.set(0.11 * (1 - e * 0.4));
      orbs[i]!.alpha = (1 - e) * 0.95;
    }
  });

  tether.destroy();
  eye.destroy();
  haze.destroy();
  crown.destroy();
  for (const s of orbs) s.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
