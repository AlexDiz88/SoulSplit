import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type Pt = { x: number; y: number };

const DARK = 0x8a74b0;
const EDGE = 0xd4c4f0;
const HOT = 0xf0e6ff;

/** Премиум: срыв мрака, усиленный при печати. */
export async function playGloomRuptureVfx(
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

  const bolt = new Sprite(TEX.darkCore());
  bolt.anchor.set(0.5);
  bolt.tint = empowered ? HOT : EDGE;
  glow.addChild(bolt);
  const mask = new Sprite(TEX.darkGlow());
  mask.anchor.set(0.5);
  mask.tint = DARK;
  glow.addChild(mask);
  const dist = Math.hypot(to.x - from.x, to.y - from.y);
  const dur = Math.max(0.14, dist / 1080);

  await tweens.to(dur, (t) => {
    bolt.x = from.x + (to.x - from.x) * t;
    bolt.y = from.y + (to.y - from.y) * t;
    bolt.scale.set(0.28 + (empowered ? 0.08 : 0));
    bolt.rotation = Math.atan2(to.y - from.y, to.x - from.x);
    mask.x = bolt.x;
    mask.y = bolt.y;
    mask.scale.set(0.4 + Math.sin(t * 22) * 0.08);
    mask.alpha = 0.45;
  });
  bolt.destroy();
  mask.destroy();

  onImpact?.();
  screenShake?.(empowered ? 8 : 5, empowered ? 0.14 : 0.1);

  const tear = new Graphics();
  crisp.addChild(tear);
  const shards: { a: number; spd: number; s: Sprite }[] = [];
  const count = empowered ? 20 : 12;
  for (let i = 0; i < count; i++) {
    const s = new Sprite(TEX.darkCore());
    s.anchor.set(0.5);
    s.tint = empowered ? HOT : EDGE;
    s.position.set(to.x, to.y);
    glow.addChild(s);
    shards.push({
      a: (Math.PI * 2 * i) / count + Math.random() * 0.15,
      spd: (empowered ? 70 : 45) + Math.random() * 60,
      s,
    });
  }

  await tweens.to(empowered ? 0.55 : 0.42, (t) => {
    const e = easeOutCubic(t);
    tear.clear();
    tear
      .moveTo(to.x - 18, to.y - 22)
      .lineTo(to.x + 6, to.y)
      .lineTo(to.x - 14, to.y + 24)
      .stroke({ color: EDGE, width: 2.5, alpha: 1 - e });
    if (empowered) {
      tear.circle(to.x, to.y, 16 + e * 34).stroke({ color: HOT, width: 3, alpha: (1 - e) * 0.85 });
      tear.circle(to.x, to.y, 8 + e * 18).stroke({ color: 0xffffff, width: 1.5, alpha: (1 - e) * 0.7 });
    } else {
      tear.circle(to.x, to.y, 12 + e * 22).stroke({ color: DARK, width: 2, alpha: 1 - e });
    }
    for (const sh of shards) {
      sh.s.x = to.x + Math.cos(sh.a) * sh.spd * e;
      sh.s.y = to.y + Math.sin(sh.a) * sh.spd * e;
      sh.s.alpha = 1 - e;
      sh.s.scale.set((empowered ? 0.16 : 0.11) * (1 - e * 0.4));
      sh.s.rotation = sh.a + t * 5;
    }
  });

  tear.destroy();
  for (const sh of shards) sh.s.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
