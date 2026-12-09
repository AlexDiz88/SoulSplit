import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type Pt = { x: number; y: number };

const COL = 0xe0a0c4;

/** Премиум: удар воли - снаряд разума и оглушение. */
export async function playWillStrikeVfx(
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

  const bolt = new Sprite(TEX.mindCore());
  bolt.anchor.set(0.5);
  bolt.blendMode = "add";
  glow.addChild(bolt);
  const haze = new Sprite(TEX.mindGlow());
  haze.anchor.set(0.5);
  haze.blendMode = "add";
  haze.alpha = 0.55;
  glow.addChild(haze);

  const dist = Math.hypot(to.x - from.x, to.y - from.y);
  const dur = Math.max(0.14, dist / 1120);

  await tweens.to(dur, (t) => {
    const x = from.x + (to.x - from.x) * t;
    const y = from.y + (to.y - from.y) * t;
    bolt.position.set(x, y);
    bolt.scale.set(0.28 + Math.sin(t * 30) * 0.06);
    bolt.rotation = t * 7;
    haze.position.set(x + Math.sin(t * 18) * 5, y + Math.cos(t * 18) * 5);
    haze.scale.set(0.4);
  });

  onImpact?.();
  screenShake?.(6, 0.11);

  const ring = new Graphics();
  crisp.addChild(ring);
  const shards: Sprite[] = [];
  for (let i = 0; i < 8; i++) {
    const s = new Sprite(TEX.mindCore());
    s.anchor.set(0.5);
    s.blendMode = "add";
    glow.addChild(s);
    shards.push(s);
  }

  await tweens.to(0.5, (t) => {
    const e = easeOutCubic(t);
    ring.clear();
    ring.circle(to.x, to.y, 8 + e * 30).stroke({ color: COL, width: 2.6, alpha: 1 - e * 0.7 });
    ring.circle(to.x, to.y, 4 + e * 14).stroke({ color: 0xffd0e8, width: 1.4, alpha: 0.9 - e * 0.5 });
    bolt.alpha = 1 - e;
    haze.alpha = (1 - e) * 0.5;
    for (let i = 0; i < shards.length; i++) {
      const a = (Math.PI * 2 * i) / shards.length + t * 2.2;
      const r = 10 + e * 38;
      shards[i]!.position.set(to.x + Math.cos(a) * r, to.y + Math.sin(a) * r);
      shards[i]!.scale.set(0.12 * (1 - e * 0.5));
      shards[i]!.alpha = (1 - e) * 0.9;
    }
  });

  bolt.destroy();
  haze.destroy();
  ring.destroy();
  for (const s of shards) s.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
