import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type Pt = { x: number; y: number };
const STEALTH = 0x9b7bb8;
const STEALTH_LIGHT = 0xd4c0e8;

/** Премиум: удар в спину, усиленный при метке. */
export async function playBackstabVfx(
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

  const bolt = new Sprite(TEX.shadowGlow());
  bolt.anchor.set(0.5);
  bolt.tint = STEALTH_LIGHT;
  glow.addChild(bolt);
  const trail = new Sprite(TEX.shadowGlow());
  trail.anchor.set(0.5);
  trail.tint = STEALTH;
  glow.addChild(trail);
  const dist = Math.hypot(to.x - from.x, to.y - from.y);
  const dur = Math.max(0.1, dist / 1400);

  await tweens.to(dur, (t) => {
    bolt.x = from.x + (to.x - from.x) * t;
    bolt.y = from.y + (to.y - from.y) * t;
    bolt.scale.set(0.28 + (empowered ? 0.1 : 0));
    bolt.rotation = Math.atan2(to.y - from.y, to.x - from.x);
    trail.x = bolt.x;
    trail.y = bolt.y;
    trail.scale.set(0.42 + Math.sin(t * 22) * 0.08);
    trail.alpha = 0.5;
  });
  bolt.destroy();
  trail.destroy();

  onImpact?.();
  screenShake?.(empowered ? 9 : 5, empowered ? 0.14 : 0.1);

  const slash = new Graphics();
  crisp.addChild(slash);
  const shards: { a: number; spd: number; s: Sprite }[] = [];
  const count = empowered ? 18 : 10;
  for (let i = 0; i < count; i++) {
    const s = new Sprite(TEX.shadowGlow());
    s.anchor.set(0.5);
    s.tint = i % 2 ? STEALTH_LIGHT : STEALTH;
    s.position.set(to.x, to.y);
    glow.addChild(s);
    shards.push({
      a: (Math.PI * 2 * i) / count + Math.random() * 0.12,
      spd: (empowered ? 75 : 48) + Math.random() * 55,
      s,
    });
  }

  await tweens.to(empowered ? 0.52 : 0.4, (t) => {
    const e = easeOutCubic(t);
    slash.clear();
    slash
      .moveTo(to.x - 20, to.y - 10)
      .lineTo(to.x + 16, to.y + 4)
      .lineTo(to.x - 8, to.y + 18)
      .stroke({ color: STEALTH_LIGHT, width: 2.6, alpha: 1 - e });
    if (empowered) {
      slash.circle(to.x, to.y, 16 + e * 32).stroke({ color: STEALTH, width: 3, alpha: (1 - e) * 0.85 });
      slash.circle(to.x, to.y, 8 + e * 16).stroke({ color: 0xffffff, width: 1.4, alpha: (1 - e) * 0.65 });
    } else {
      slash.circle(to.x, to.y, 12 + e * 20).stroke({ color: STEALTH, width: 2, alpha: 1 - e });
    }
    for (const sh of shards) {
      sh.s.x = to.x + Math.cos(sh.a) * sh.spd * e;
      sh.s.y = to.y + Math.sin(sh.a) * sh.spd * e;
      sh.s.alpha = 1 - e;
      sh.s.scale.set((empowered ? 0.16 : 0.11) * (1 - e * 0.4));
      sh.s.rotation = sh.a + t * 5;
    }
  });

  slash.destroy();
  for (const sh of shards) sh.s.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
