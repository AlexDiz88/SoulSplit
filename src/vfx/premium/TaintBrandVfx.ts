import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type Pt = { x: number; y: number };

const NECRO = 0x8aaa78;
const NECRO_HOT = 0xc8e0b0;

/** Премиум: клеймо тлена на цели. */
export async function playTaintBrandVfx(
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

  const bolt = new Sprite(TEX.necroCore());
  bolt.anchor.set(0.5);
  bolt.blendMode = "add";
  glow.addChild(bolt);
  const ghost = new Sprite(TEX.necroGlow());
  ghost.anchor.set(0.5);
  ghost.blendMode = "add";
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
    const s = new Sprite(TEX.necroGlow());
    s.anchor.set(0.5);
    s.blendMode = "add";
    s.scale.set(0.1);
    glow.addChild(s);
    runes.push(s);
  }

  await tweens.to(0.62, (t) => {
    const e = easeOutCubic(t);
    seal.clear();
    const R = 10 + e * 20;
    seal.circle(to.x, to.y, R).stroke({ color: NECRO_HOT, width: 2.5, alpha: 1 - e * 0.4 });
    seal.circle(to.x, to.y, R * 0.55).stroke({ color: NECRO, width: 1.6, alpha: 0.85 - e * 0.3 });
    for (let i = 0; i < 5; i++) {
      const a = (Math.PI * 2 * i) / 5 + t * 1.2;
      seal
        .moveTo(to.x + Math.cos(a) * 4, to.y + Math.sin(a) * 4)
        .lineTo(to.x + Math.cos(a) * R, to.y + Math.sin(a) * R)
        .stroke({ color: 0xa8c890, width: 1.5, alpha: (1 - e) * 0.85 });
    }
    for (let i = 0; i < runes.length; i++) {
      const s = runes[i]!;
      const a = (Math.PI * 2 * i) / runes.length + t * 1.5;
      s.position.set(to.x + Math.cos(a) * R * 0.85, to.y + Math.sin(a) * R * 0.85);
      s.alpha = (1 - e) * 0.9;
      s.scale.set(0.1 + (1 - e) * 0.08);
    }
  });

  seal.destroy();
  for (const s of runes) s.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
