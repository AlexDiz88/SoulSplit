import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type Pt = { x: number; y: number };
const COL = 0xa3b56a;

/** Премиум: срыв добычи, усиленный при метке. */
export async function playQuarryBreakVfx(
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

  const bolt = new Sprite(TEX.huntCore());
  bolt.anchor.set(0.5);
  glow.addChild(bolt);
  const mask = new Sprite(TEX.huntGlow());
  mask.anchor.set(0.5);
  mask.tint = empowered ? 0xd8e8a8 : COL;
  glow.addChild(mask);
  const dist = Math.hypot(to.x - from.x, to.y - from.y);
  const dur = Math.max(0.14, dist / 1080);
  const ang = Math.atan2(to.y - from.y, to.x - from.x);

  await tweens.to(dur, (t) => {
    bolt.x = from.x + (to.x - from.x) * t;
    bolt.y = from.y + (to.y - from.y) * t;
    bolt.scale.set(0.28 + (empowered ? 0.08 : 0));
    bolt.rotation = ang;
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
  const count = empowered ? 18 : 11;
  for (let i = 0; i < count; i++) {
    const s = new Sprite(TEX.huntCore());
    s.anchor.set(0.5);
    s.position.set(to.x, to.y);
    glow.addChild(s);
    shards.push({
      a: (Math.PI * 2 * i) / count + Math.random() * 0.15,
      spd: (empowered ? 65 : 42) + Math.random() * 55,
      s,
    });
  }

  await tweens.to(empowered ? 0.52 : 0.4, (t) => {
    const e = easeOutCubic(t);
    tear.clear();
    tear
      .moveTo(to.x - 16, to.y - 20)
      .lineTo(to.x + 8, to.y)
      .lineTo(to.x - 12, to.y + 22)
      .stroke({ color: COL, width: 2.5, alpha: 1 - e });
    if (empowered) {
      tear.circle(to.x, to.y, 14 + e * 32).stroke({ color: 0xd8e8a8, width: 3, alpha: (1 - e) * 0.85 });
    }
    for (const sh of shards) {
      sh.s.x = to.x + Math.cos(sh.a) * sh.spd * e;
      sh.s.y = to.y + Math.sin(sh.a) * sh.spd * e;
      sh.s.alpha = 1 - e;
      sh.s.scale.set(0.12 * (1 - e * 0.5));
    }
  });

  tear.destroy();
  for (const sh of shards) sh.s.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
