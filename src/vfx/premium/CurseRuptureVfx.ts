import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type Pt = { x: number; y: number };
const COL = 0xa57ad4;

/** Премиум: срыв порчи - усиленный удар при печати. */
export async function playCurseRuptureVfx(
  layer: Container,
  tweens: TweenManager,
  from: Pt,
  to: Pt,
  empowered: boolean,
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

  const bolt = new Sprite(TEX.witchcraftCore());
  bolt.anchor.set(0.5);
  bolt.blendMode = "add";
  glow.addChild(bolt);
  const trail = new Sprite(TEX.witchcraftGlow());
  trail.anchor.set(0.5);
  trail.blendMode = "add";
  glow.addChild(trail);

  const dist = Math.hypot(to.x - from.x, to.y - from.y);
  const dur = Math.max(0.14, dist / 1150);

  await tweens.to(dur, (t) => {
    const x = from.x + (to.x - from.x) * t;
    const y = from.y + (to.y - from.y) * t;
    bolt.position.set(x, y);
    bolt.scale.set((empowered ? 0.34 : 0.26) + Math.sin(t * 32) * 0.05);
    trail.position.set(x, y);
    trail.scale.set(empowered ? 0.5 : 0.38);
    trail.alpha = 0.45;
  });

  onImpact?.();
  screenShake?.(empowered ? 8 : 5, empowered ? 0.14 : 0.1);

  const burst = new Graphics();
  crisp.addChild(burst);
  const bits: Sprite[] = [];
  const n = empowered ? 14 : 8;
  for (let i = 0; i < n; i++) {
    const s = new Sprite(TEX.witchcraftCore());
    s.anchor.set(0.5);
    s.blendMode = "add";
    glow.addChild(s);
    bits.push(s);
  }

  await tweens.to(0.55, (t) => {
    const e = easeOutCubic(t);
    burst.clear();
    const R = (empowered ? 16 : 10) + e * (empowered ? 40 : 26);
    burst.circle(to.x, to.y, R).stroke({ color: COL, width: 2.6, alpha: 1 - e * 0.75 });
    if (empowered) {
      burst.circle(to.x, to.y, R * 0.55).stroke({ color: 0xe8d0ff, width: 2, alpha: 0.8 - e * 0.5 });
    }
    bolt.alpha = 1 - e;
    trail.alpha = (1 - e) * 0.4;
    for (let i = 0; i < bits.length; i++) {
      const a = (Math.PI * 2 * i) / bits.length + t * 3;
      const r = 8 + e * (empowered ? 48 : 32);
      bits[i]!.position.set(to.x + Math.cos(a) * r, to.y + Math.sin(a) * r);
      bits[i]!.scale.set(0.14 * (1 - e * 0.4));
      bits[i]!.alpha = (1 - e) * 0.95;
    }
  });

  bolt.destroy();
  trail.destroy();
  burst.destroy();
  for (const s of bits) s.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
