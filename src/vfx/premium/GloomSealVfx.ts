import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type Pt = { x: number; y: number };

const DARK = 0x8a74b0;
const EDGE = 0xd4c4f0;

/** Премиум: печать мрака на цели. */
export async function playGloomSealVfx(
  layer: Container,
  tweens: TweenManager,
  from: Pt,
  to: Pt,
  onSeal?: () => void,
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

  const bolt = new Sprite(TEX.darkCore());
  bolt.anchor.set(0.5);
  bolt.tint = EDGE;
  glow.addChild(bolt);
  const ghost = new Sprite(TEX.darkGlow());
  ghost.anchor.set(0.5);
  ghost.tint = DARK;
  glow.addChild(ghost);
  const dist = Math.hypot(to.x - from.x, to.y - from.y);
  const dur = Math.max(0.12, dist / 1100);

  await tweens.to(dur, (t) => {
    bolt.x = from.x + (to.x - from.x) * t;
    bolt.y = from.y + (to.y - from.y) * t;
    bolt.scale.set(0.26 + Math.sin(t * 28) * 0.05);
    bolt.rotation = t * 8;
    ghost.x = bolt.x + Math.sin(t * 20) * 6;
    ghost.y = bolt.y + Math.cos(t * 20) * 6;
    ghost.scale.set(0.32);
    ghost.alpha = 0.4;
  });
  bolt.destroy();
  ghost.destroy();

  onSeal?.();
  screenShake?.(4, 0.09);

  const seal = new Graphics();
  crisp.addChild(seal);
  const runes: Sprite[] = [];
  for (let i = 0; i < 7; i++) {
    const s = new Sprite(TEX.darkGlow());
    s.anchor.set(0.5);
    s.tint = EDGE;
    s.blendMode = "add";
    glow.addChild(s);
    runes.push(s);
  }

  await tweens.to(0.55, (t) => {
    const e = easeOutCubic(t);
    seal.clear();
    seal.circle(to.x, to.y, 10 + e * 22).stroke({ color: EDGE, width: 2.4, alpha: 1 - e * 0.35 });
    seal.circle(to.x, to.y, 4 + e * 10).stroke({ color: DARK, width: 1.6, alpha: (1 - e) * 0.9 });
    for (let i = 0; i < runes.length; i++) {
      const a = (Math.PI * 2 * i) / runes.length + t * 2;
      const r = 16 + e * 10;
      runes[i]!.position.set(to.x + Math.cos(a) * r, to.y + Math.sin(a) * r);
      runes[i]!.scale.set(0.12 + (1 - e) * 0.08);
      runes[i]!.alpha = 0.7 * (1 - e * 0.5);
    }
  });

  seal.destroy();
  for (const s of runes) s.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
