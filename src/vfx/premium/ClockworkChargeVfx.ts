import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type Pt = { x: number; y: number };

const STEEL = 0xa8b0bc;
const TICK = 0xffd080;

/** Установка часового заряда. */
export async function playClockworkChargeArmVfx(
  layer: Container,
  tweens: TweenManager,
  at: Pt,
): Promise<void> {
  const root = new Container();
  root.eventMode = "none";
  layer.addChild(root);
  const glow = new Container();
  glow.blendMode = "add";
  glow.filters = [new BlurFilter({ strength: 1.6, quality: 2 })];
  root.addChild(glow);
  const crisp = new Container();
  root.addChild(crisp);

  const core = new Sprite(TEX.steelGlow());
  core.anchor.set(0.5);
  core.position.set(at.x, at.y);
  glow.addChild(core);
  const dial = new Graphics();
  crisp.addChild(dial);

  await tweens.to(0.4, (t) => {
    const e = easeOutCubic(t);
    core.scale.set(0.2 + e * 0.5);
    core.alpha = 0.4 + e * 0.45;
    dial.clear();
    dial.circle(at.x, at.y, 16 + e * 8).stroke({ color: STEEL, width: 2, alpha: 0.5 + e * 0.4 });
    const hand = e * Math.PI * 1.5;
    dial
      .moveTo(at.x, at.y)
      .lineTo(at.x + Math.cos(hand - Math.PI / 2) * 18, at.y + Math.sin(hand - Math.PI / 2) * 18)
      .stroke({ color: TICK, width: 2.5, alpha: 0.6 + e * 0.35 });
  });

  await tweens.to(0.12, (t) => {
    core.alpha *= 1 - t;
    dial.alpha = 1 - t;
  });
  root.destroy({ children: true });
}

/** Срыв часового заряда. */
export async function playClockworkChargeDetonateVfx(
  layer: Container,
  tweens: TweenManager,
  at: Pt,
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

  const blast = new Sprite(TEX.steelGlow());
  blast.anchor.set(0.5);
  blast.position.set(at.x, at.y);
  glow.addChild(blast);
  const rings = new Graphics();
  crisp.addChild(rings);

  screenShake?.(12, 0.2);
  onImpact?.();

  await tweens.to(0.45, (t) => {
    const e = easeOutCubic(t);
    blast.scale.set(0.35 + e * 1.1);
    blast.alpha = 0.9 * (1 - e);
    rings.clear();
    for (let i = 0; i < 4; i++) {
      const local = Math.max(0, Math.min(1, e * 1.3 - i * 0.15));
      if (local <= 0) continue;
      rings.circle(at.x, at.y, 12 + local * 55).stroke({
        color: i % 2 ? TICK : STEEL,
        width: 3.5 * (1 - local) + 1,
        alpha: (1 - local) * 0.85,
      });
    }
  });

  root.destroy({ children: true });
}
