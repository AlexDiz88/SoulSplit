import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type Pt = { x: number; y: number };

const COL = 0xefe6c8;

/** Премиум: цепная молния - прыжки по целям с колбэком на каждый удар. */
export async function playChainLightningVfx(
  layer: Container,
  tweens: TweenManager,
  from: Pt,
  hops: Pt[],
  onHop?: (index: number) => void,
  screenShake?: (amp: number, dur: number) => void,
): Promise<void> {
  const root = new Container();
  root.eventMode = "none";
  layer.addChild(root);
  const glow = new Container();
  glow.blendMode = "add";
  glow.filters = [new BlurFilter({ strength: 2.1, quality: 2 })];
  root.addChild(glow);
  const crisp = new Container();
  root.addChild(crisp);

  let prev = from;
  for (let i = 0; i < hops.length; i++) {
    const to = hops[i]!;
    const bolt = new Graphics();
    crisp.addChild(bolt);
    const core = new Sprite(TEX.lightningCore());
    core.anchor.set(0.5);
    core.tint = COL;
    core.blendMode = "add";
    glow.addChild(core);

    let hit = false;
    await tweens.to(0.22, (t) => {
      const e = easeOutCubic(t);
      if (!hit && e >= 0.7) {
        hit = true;
        screenShake?.(6 + i, 0.08);
        onHop?.(i);
      }
      const x = prev.x + (to.x - prev.x) * e;
      const y = prev.y + (to.y - prev.y) * e;
      core.position.set(x, y);
      core.scale.set(0.22 + e * 0.2);
      core.alpha = 0.9;
      const zig = 8 + Math.sin(e * 30 + i) * 5;
      const mx = (prev.x + to.x) / 2 + zig;
      const my = (prev.y + to.y) / 2 - zig * 0.5;
      bolt.clear();
      bolt
        .moveTo(prev.x, prev.y)
        .lineTo(mx, my)
        .lineTo(to.x, to.y)
        .stroke({ color: COL, width: 3.2, alpha: 0.95 });
      bolt
        .moveTo(prev.x, prev.y)
        .lineTo(mx, my)
        .lineTo(to.x, to.y)
        .stroke({ color: 0xffffff, width: 1.2, alpha: 0.8 });
    });

    const ring = new Graphics();
    crisp.addChild(ring);
    await tweens.to(0.12, (t) => {
      ring.clear();
      ring.circle(to.x, to.y, 8 + t * 22).stroke({
        color: COL,
        width: 2.5 * (1 - t),
        alpha: 1 - t,
      });
      core.alpha = 1 - t;
    });
    bolt.destroy();
    core.destroy();
    ring.destroy();
    prev = to;
  }

  glow.filters = null;
  root.destroy({ children: true });
}
