import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type Pt = { x: number; y: number };
const BLOOD = 0xd45454;

/** Премиум: кровавый срыв, усиленный при метке. */
export async function playSanguineBurstVfx(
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

  const bolt = new Sprite(TEX.bloodGlow());
  bolt.anchor.set(0.5);
  bolt.tint = BLOOD;
  glow.addChild(bolt);
  const mask = new Sprite(TEX.bloodGlow());
  mask.anchor.set(0.5);
  mask.tint = empowered ? 0xff6060 : 0xff8080;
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
    mask.scale.set(0.4 + Math.sin(t * 22) * 0.08);
    mask.alpha = 0.45;
  });
  bolt.destroy();
  mask.destroy();

  onImpact?.();
  screenShake?.(empowered ? 9 : 6, 0.13);

  const blast = new Graphics();
  crisp.addChild(blast);
  const shards: { g: Graphics; vx: number; vy: number }[] = [];
  for (let i = 0; i < (empowered ? 14 : 9); i++) {
    const g = new Graphics();
    g.circle(0, 0, 2 + Math.random() * 3).fill({ color: i % 2 ? 0xff9090 : BLOOD, alpha: 0.95 });
    crisp.addChild(g);
    const a = (Math.PI * 2 * i) / (empowered ? 14 : 9) + Math.random() * 0.3;
    shards.push({
      g,
      vx: Math.cos(a) * (60 + Math.random() * 90),
      vy: Math.sin(a) * (60 + Math.random() * 90),
    });
  }

  await tweens.to(0.6, (t) => {
    const e = easeOutCubic(t);
    blast.clear();
    blast.circle(to.x, to.y, 10 + e * (empowered ? 44 : 30)).stroke({
      color: BLOOD,
      width: 3 * (1 - e) + 1,
      alpha: 1 - e * 0.35,
    });
    if (empowered) {
      blast.circle(to.x, to.y, 6 + e * 22).fill({ color: 0xff6060, alpha: (1 - e) * 0.35 });
    }
    for (const s of shards) {
      s.g.x = to.x + s.vx * e;
      s.g.y = to.y + s.vy * e;
      s.g.alpha = 1 - e;
    }
  });

  blast.destroy();
  for (const s of shards) s.g.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
