import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type Pt = { x: number; y: number };
const FIRE = 0xff7a3d;

/** Премиум: клеймо жара на цели. */
export async function playHeatBrandVfx(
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

  const bolt = new Sprite(TEX.fireCore());
  bolt.anchor.set(0.5);
  bolt.tint = FIRE;
  glow.addChild(bolt);
  const ghost = new Sprite(TEX.fireGlow());
  ghost.anchor.set(0.5);
  ghost.tint = FIRE;
  glow.addChild(ghost);
  const dist = Math.hypot(to.x - from.x, to.y - from.y);
  const dur = Math.max(0.12, dist / 1100);

  await tweens.to(dur, (t) => {
    bolt.x = from.x + (to.x - from.x) * t;
    bolt.y = from.y + (to.y - from.y) * t;
    bolt.scale.set(0.26 + Math.sin(t * 28) * 0.05);
    bolt.rotation = t * 9;
    ghost.x = bolt.x + Math.sin(t * 20) * 5;
    ghost.y = bolt.y + Math.cos(t * 20) * 5;
    ghost.scale.set(0.34);
    ghost.alpha = 0.45;
  });
  bolt.destroy();
  ghost.destroy();

  onSeal?.();
  screenShake?.(4, 0.09);

  const seal = new Graphics();
  crisp.addChild(seal);
  const embers: Sprite[] = [];
  for (let i = 0; i < 7; i++) {
    const s = new Sprite(TEX.fireCore());
    s.anchor.set(0.5);
    s.tint = FIRE;
    s.scale.set(0.1);
    glow.addChild(s);
    embers.push(s);
  }

  await tweens.to(0.62, (t) => {
    const e = easeOutCubic(t);
    seal.clear();
    const R = 10 + e * 20;
    seal.circle(to.x, to.y, R).stroke({ color: FIRE, width: 2.5, alpha: 1 - e * 0.4 });
    seal.circle(to.x, to.y, R * 0.55).stroke({ color: 0xffc090, width: 1.6, alpha: 0.85 - e * 0.3 });
    for (let i = 0; i < 5; i++) {
      const a = (Math.PI * 2 * i) / 5 + t * 1.4;
      seal
        .moveTo(to.x + Math.cos(a) * 4, to.y + Math.sin(a) * 4)
        .lineTo(to.x + Math.cos(a) * R, to.y + Math.sin(a) * R)
        .stroke({ color: 0xffa060, width: 1.5, alpha: (1 - e) * 0.85 });
    }
    for (let i = 0; i < embers.length; i++) {
      const s = embers[i]!;
      const a = (Math.PI * 2 * i) / embers.length + t * 2;
      s.x = to.x + Math.cos(a) * R * 0.85;
      s.y = to.y + Math.sin(a) * R * 0.85;
      s.alpha = 1 - e;
      s.scale.set(0.1 + (1 - e) * 0.08);
    }
  });

  seal.destroy();
  for (const s of embers) s.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
