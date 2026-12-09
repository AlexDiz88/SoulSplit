import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type Pt = { x: number; y: number };
const BLOOD = 0xd45454;

/** Премиум: жатва алого - тяжёлый удар с подпиткой. */
export async function playScarletReapVfx(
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

  const charge = new Sprite(TEX.bloodGlow());
  charge.anchor.set(0.5);
  charge.tint = BLOOD;
  charge.position.set(from.x, from.y);
  glow.addChild(charge);
  await tweens.to(0.18, (t) => {
    charge.scale.set(0.4 + t * 0.7);
    charge.alpha = 0.5 + t * 0.45;
  });

  const bolt = new Sprite(TEX.bloodGlow());
  bolt.anchor.set(0.5);
  bolt.tint = empowered ? 0xff6060 : BLOOD;
  glow.addChild(bolt);
  const dist = Math.hypot(to.x - from.x, to.y - from.y);
  const dur = Math.max(0.14, dist / 1000);

  await tweens.to(dur, (t) => {
    bolt.x = from.x + (to.x - from.x) * t;
    bolt.y = from.y + (to.y - from.y) * t;
    bolt.scale.set(0.35 + (empowered ? 0.12 : 0) + Math.sin(t * 20) * 0.05);
    bolt.rotation = Math.atan2(to.y - from.y, to.x - from.x) + t * 4;
    charge.alpha = (1 - t) * 0.6;
  });
  bolt.destroy();
  charge.destroy();

  onImpact?.();
  screenShake?.(empowered ? 10 : 7, 0.15);

  const blast = new Graphics();
  crisp.addChild(blast);
  const ring = new Sprite(TEX.bloodGlow());
  ring.anchor.set(0.5);
  ring.tint = BLOOD;
  ring.position.set(to.x, to.y);
  glow.addChild(ring);

  await tweens.to(0.65, (t) => {
    const e = easeOutCubic(t);
    blast.clear();
    blast.circle(to.x, to.y, 12 + e * (empowered ? 48 : 36)).stroke({
      color: 0xff8080,
      width: 3.5 * (1 - e) + 1,
      alpha: 1 - e * 0.4,
    });
    if (empowered) {
      blast.circle(to.x, to.y, 8 + e * 28).fill({ color: BLOOD, alpha: (1 - e) * 0.35 });
    }
    ring.scale.set(0.4 + e * 1.1);
    ring.alpha = (1 - e) * 0.85;
  });

  blast.destroy();
  ring.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
