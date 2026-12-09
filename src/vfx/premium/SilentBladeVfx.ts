import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type Pt = { x: number; y: number };
const STEALTH = 0x9b7bb8;
const STEALTH_LIGHT = 0xd4c0e8;

/** Премиум: тихий клинок - удар и вспышка молчания. */
export async function playSilentBladeVfx(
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
  glow.filters = [new BlurFilter({ strength: 2.2, quality: 2 })];
  root.addChild(glow);
  const crisp = new Container();
  root.addChild(crisp);

  const blade = new Sprite(TEX.shadowGlow());
  blade.anchor.set(0.5);
  blade.tint = STEALTH_LIGHT;
  glow.addChild(blade);
  const dist = Math.hypot(to.x - from.x, to.y - from.y);
  const dur = Math.max(0.1, dist / 1300);

  await tweens.to(dur, (t) => {
    blade.x = from.x + (to.x - from.x) * t;
    blade.y = from.y + (to.y - from.y) * t;
    blade.scale.set(0.3 + Math.sin(t * 24) * 0.05);
    blade.rotation = Math.atan2(to.y - from.y, to.x - from.x);
    blade.alpha = 0.55 + t * 0.4;
  });
  blade.destroy();

  onImpact?.();
  screenShake?.(6, 0.11);

  const ring = new Graphics();
  crisp.addChild(ring);
  const hush = new Sprite(TEX.shadowGlow());
  hush.anchor.set(0.5);
  hush.position.set(to.x, to.y);
  hush.tint = STEALTH;
  glow.addChild(hush);

  await tweens.to(0.48, (t) => {
    const e = easeOutCubic(t);
    ring.clear();
    ring.circle(to.x, to.y, 10 + e * 28).stroke({ color: STEALTH_LIGHT, width: 2.4, alpha: 1 - e });
    ring.circle(to.x, to.y, 6 + e * 14).stroke({ color: STEALTH, width: 1.6, alpha: (1 - e) * 0.85 });
    hush.scale.set(0.35 + e * 0.55);
    hush.alpha = (1 - e) * 0.8;
  });

  ring.destroy();
  hush.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
