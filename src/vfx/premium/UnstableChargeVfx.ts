import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type Pt = { x: number; y: number };

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/** Премиум: нестабильный заряд - снаряд + мерцающий DoT-маркер. */
export async function playUnstableChargeVfx(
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

  const bolt = new Sprite(TEX.arcaneCore());
  bolt.anchor.set(0.5);
  bolt.blendMode = "add";
  glow.addChild(bolt);
  const dist = Math.hypot(to.x - from.x, to.y - from.y);
  const dur = Math.max(0.15, dist / 920);

  await tweens.to(dur, (t) => {
    const x = lerp(from.x, to.x, t);
    const y = lerp(from.y, to.y, t);
    const pulse = 1 + Math.sin(t * 40) * 0.15;
    bolt.position.set(x, y);
    bolt.scale.set(0.4 * pulse);
    bolt.rotation = t * 12;
  });

  bolt.destroy();
  onImpact?.();
  screenShake?.(6, 0.12);

  const mark = new Graphics();
  crisp.addChild(mark);
  const sparks: Sprite[] = [];
  for (let i = 0; i < 10; i++) {
    const s = new Sprite(TEX.arcaneGlow());
    s.anchor.set(0.5);
    s.blendMode = "add";
    glow.addChild(s);
    sparks.push(s);
  }

  await tweens.to(0.55, (t) => {
    const e = easeOutCubic(t);
    mark.clear();
    const pulse = 0.7 + Math.sin(t * 24) * 0.3;
    mark.circle(to.x, to.y, 8 + e * 20).stroke({ color: 0xe8c0ff, width: 2.5, alpha: (1 - e) * pulse });
    mark.circle(to.x, to.y, 4).fill({ color: 0xc45ad4, alpha: (1 - e) * 0.7 });
    for (let i = 0; i < sparks.length; i++) {
      const s = sparks[i]!;
      const a = (Math.PI * 2 * i) / sparks.length + t * 4;
      s.x = to.x + Math.cos(a) * (10 + e * 22);
      s.y = to.y + Math.sin(a) * (10 + e * 22);
      s.scale.set(0.12 + (1 - e) * 0.1);
      s.alpha = (1 - e) * 0.85;
    }
  });

  mark.destroy();
  for (const s of sparks) s.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
