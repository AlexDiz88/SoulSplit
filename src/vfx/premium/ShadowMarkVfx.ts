import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type Pt = { x: number; y: number };
const STEALTH = 0x9b7bb8;
const STEALTH_LIGHT = 0xd4c0e8;

/** Премиум: метка тени на цели. */
export async function playShadowMarkVfx(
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

  const bolt = new Sprite(TEX.shadowGlow());
  bolt.anchor.set(0.5);
  bolt.tint = STEALTH_LIGHT;
  glow.addChild(bolt);
  const ghost = new Sprite(TEX.shadowGlow());
  ghost.anchor.set(0.5);
  ghost.tint = STEALTH;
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
    ghost.scale.set(0.34);
    ghost.alpha = 0.45;
  });
  bolt.destroy();
  ghost.destroy();

  onSeal?.();
  screenShake?.(4, 0.09);

  const seal = new Graphics();
  crisp.addChild(seal);
  const runes: Sprite[] = [];
  for (let i = 0; i < 5; i++) {
    const s = new Sprite(TEX.shadowGlow());
    s.anchor.set(0.5);
    s.tint = STEALTH_LIGHT;
    s.scale.set(0.1);
    glow.addChild(s);
    runes.push(s);
  }

  await tweens.to(0.55, (t) => {
    const e = easeOutCubic(t);
    seal.clear();
    const R = 10 + e * 18;
    seal.circle(to.x, to.y, R).stroke({ color: STEALTH_LIGHT, width: 2.5, alpha: 1 - e * 0.45 });
    seal.circle(to.x, to.y, R * 0.5).stroke({ color: STEALTH, width: 1.5, alpha: 0.85 - e * 0.3 });
    for (let i = 0; i < 3; i++) {
      const a = (Math.PI * 2 * i) / 3 + t * 1.4;
      seal
        .moveTo(to.x + Math.cos(a) * 4, to.y + Math.sin(a) * 4)
        .lineTo(to.x + Math.cos(a) * R, to.y + Math.sin(a) * R)
        .stroke({ color: STEALTH_LIGHT, width: 1.5, alpha: (1 - e) * 0.85 });
    }
    for (let i = 0; i < runes.length; i++) {
      const s = runes[i]!;
      const a = (Math.PI * 2 * i) / runes.length + t * 2;
      s.x = to.x + Math.cos(a) * (R + 5);
      s.y = to.y + Math.sin(a) * (R + 5);
      s.alpha = (1 - e) * 0.85;
    }
  });

  seal.destroy();
  for (const s of runes) s.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
