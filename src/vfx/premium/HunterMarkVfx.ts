import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type Pt = { x: number; y: number };
const COL = 0xa3b56a;

/** Премиум: метка охотника на цели. */
export async function playHunterMarkVfx(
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

  const bolt = new Sprite(TEX.huntCore());
  bolt.anchor.set(0.5);
  glow.addChild(bolt);
  const ghost = new Sprite(TEX.huntGlow());
  ghost.anchor.set(0.5);
  glow.addChild(ghost);
  const dist = Math.hypot(to.x - from.x, to.y - from.y);
  const dur = Math.max(0.12, dist / 1100);

  await tweens.to(dur, (t) => {
    bolt.x = from.x + (to.x - from.x) * t;
    bolt.y = from.y + (to.y - from.y) * t;
    bolt.scale.set(0.24 + Math.sin(t * 26) * 0.05);
    bolt.rotation = t * 7;
    ghost.x = bolt.x;
    ghost.y = bolt.y;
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
  for (let i = 0; i < 6; i++) {
    const s = new Sprite(TEX.huntGlow());
    s.anchor.set(0.5);
    s.scale.set(0.1);
    glow.addChild(s);
    runes.push(s);
  }

  await tweens.to(0.58, (t) => {
    const e = easeOutCubic(t);
    seal.clear();
    const R = 10 + e * 18;
    seal.circle(to.x, to.y, R).stroke({ color: COL, width: 2.5, alpha: 1 - e * 0.35 });
    seal.circle(to.x, to.y, R * 0.5).stroke({ color: 0xd8e8a8, width: 1.5, alpha: 0.85 - e * 0.3 });
    for (let i = 0; i < 4; i++) {
      const a = (Math.PI * 2 * i) / 4 + Math.PI / 4;
      seal
        .moveTo(to.x + Math.cos(a) * 4, to.y + Math.sin(a) * 4)
        .lineTo(to.x + Math.cos(a) * R, to.y + Math.sin(a) * R)
        .stroke({ color: 0xc8d890, width: 1.5, alpha: (1 - e) * 0.85 });
    }
    for (let i = 0; i < runes.length; i++) {
      const a = (Math.PI * 2 * i) / runes.length + t * 2;
      runes[i]!.x = to.x + Math.cos(a) * (R + 8);
      runes[i]!.y = to.y + Math.sin(a) * (R + 8);
      runes[i]!.alpha = (1 - e) * 0.85;
    }
  });

  seal.destroy();
  for (const s of runes) s.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
