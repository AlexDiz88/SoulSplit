import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

const COL = 0x6aaa62;
const HEAL = 0x8fd87a;

/** Премиум: дар рощи - лечение и сброс порчи. */
export async function playGroveGiftVfx(
  layer: Container,
  tweens: TweenManager,
  x: number,
  y: number,
  radius = 70,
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

  const core = new Sprite(TEX.natureGlow());
  core.anchor.set(0.5);
  core.position.set(x, y);
  glow.addChild(core);

  const leaves: { s: Sprite; a: number; r: number }[] = [];
  for (let i = 0; i < 10; i++) {
    const s = new Sprite(TEX.natureCore());
    s.anchor.set(0.5);
    s.blendMode = "add";
    glow.addChild(s);
    leaves.push({ s, a: (Math.PI * 2 * i) / 10, r: radius * 0.55 });
  }

  await tweens.to(0.28, (t) => {
    core.scale.set(0.35 + t * 0.55);
    core.alpha = 0.45 + t * 0.45;
    for (const o of leaves) {
      o.s.position.set(
        x + Math.cos(o.a + t * 3) * o.r * (1 - t * 0.3),
        y + Math.sin(o.a + t * 3) * o.r * (1 - t * 0.3),
      );
      o.s.scale.set(0.16 + t * 0.1);
      o.s.alpha = 0.5 + t * 0.4;
    }
  });

  screenShake?.(3, 0.08);
  const ring = new Graphics();
  crisp.addChild(ring);

  await tweens.to(0.7, (t) => {
    const e = easeOutCubic(t);
    core.alpha = (1 - e) * 0.7;
    core.scale.set(0.9 + e * 0.8);
    ring.clear();
    ring.circle(x, y, radius * (0.3 + e * 0.7)).stroke({
      color: COL,
      width: 2.2,
      alpha: (1 - e) * 0.85,
    });
    ring.circle(x, y, radius * (0.2 + e * 0.45)).stroke({
      color: HEAL,
      width: 1.5,
      alpha: (1 - e) * 0.6,
    });
    for (const o of leaves) {
      o.s.y = y - e * 36;
      o.s.alpha = (1 - e) * 0.85;
      o.s.scale.set(0.2 * (1 - e * 0.5));
    }
  });

  root.destroy({ children: true });
}
