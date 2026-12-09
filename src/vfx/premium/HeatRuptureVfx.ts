import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type Pt = { x: number; y: number };
const FIRE = 0xff7a3d;

/** Премиум: срыв жара, усиленный при клейме. */
export async function playHeatRuptureVfx(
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
  glow.filters = [new BlurFilter({ strength: 2.3, quality: 2 })];
  root.addChild(glow);
  const crisp = new Container();
  root.addChild(crisp);

  const bolt = new Sprite(TEX.fireCore());
  bolt.anchor.set(0.5);
  bolt.tint = FIRE;
  glow.addChild(bolt);
  const mask = new Sprite(TEX.fireGlow());
  mask.anchor.set(0.5);
  mask.tint = empowered ? 0xffa050 : FIRE;
  glow.addChild(mask);
  const dist = Math.hypot(to.x - from.x, to.y - from.y);
  const dur = Math.max(0.14, dist / 1080);

  await tweens.to(dur, (t) => {
    bolt.x = from.x + (to.x - from.x) * t;
    bolt.y = from.y + (to.y - from.y) * t;
    bolt.scale.set(0.28 + (empowered ? 0.1 : 0));
    bolt.rotation = Math.atan2(to.y - from.y, to.x - from.x);
    mask.x = bolt.x;
    mask.y = bolt.y;
    mask.scale.set(0.42 + Math.sin(t * 22) * 0.08);
    mask.alpha = 0.5;
  });
  bolt.destroy();
  mask.destroy();

  onImpact?.();
  screenShake?.(empowered ? 9 : 5, empowered ? 0.15 : 0.1);

  const burst = new Graphics();
  crisp.addChild(burst);
  const shards: { a: number; spd: number; s: Sprite }[] = [];
  const count = empowered ? 22 : 12;
  for (let i = 0; i < count; i++) {
    const s = new Sprite(TEX.fireCore());
    s.anchor.set(0.5);
    s.tint = FIRE;
    s.position.set(to.x, to.y);
    glow.addChild(s);
    shards.push({
      a: (Math.PI * 2 * i) / count + Math.random() * 0.15,
      spd: (empowered ? 80 : 50) + Math.random() * 55,
      s,
    });
  }

  await tweens.to(empowered ? 0.55 : 0.42, (t) => {
    const e = easeOutCubic(t);
    burst.clear();
    if (empowered) {
      burst.circle(to.x, to.y, 18 + e * 40).stroke({ color: FIRE, width: 3.2, alpha: (1 - e) * 0.9 });
      burst.circle(to.x, to.y, 8 + e * 22).stroke({ color: 0xffe0a8, width: 1.6, alpha: (1 - e) * 0.75 });
    } else {
      burst.circle(to.x, to.y, 12 + e * 24).stroke({ color: FIRE, width: 2.2, alpha: 1 - e });
    }
    for (const sh of shards) {
      sh.s.x = to.x + Math.cos(sh.a) * sh.spd * e;
      sh.s.y = to.y + Math.sin(sh.a) * sh.spd * e;
      sh.s.alpha = 1 - e;
      sh.s.scale.set((empowered ? 0.18 : 0.12) * (1 - e * 0.4));
      sh.s.rotation = sh.a + t * 5;
    }
  });

  burst.destroy();
  for (const sh of shards) sh.s.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
