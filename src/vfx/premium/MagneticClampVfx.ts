import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type Pt = { x: number; y: number };

const STEEL = 0xa8b0bc;
const MAG = 0x70b0ff;

/** Премиум: магнитная клешня - захват цели. */
export async function playMagneticClampVfx(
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
  glow.filters = [new BlurFilter({ strength: 2, quality: 2 })];
  root.addChild(glow);
  const crisp = new Container();
  root.addChild(crisp);

  const charge = new Sprite(TEX.steelGlow());
  charge.anchor.set(0.5);
  charge.position.set(from.x, from.y);
  glow.addChild(charge);
  const field = new Graphics();
  crisp.addChild(field);

  await tweens.to(0.22, (t) => {
    charge.scale.set(0.2 + t * 0.45);
    charge.alpha = 0.45 + t * 0.45;
    field.clear();
    field.circle(from.x, from.y, 10 + t * 16).stroke({
      color: MAG,
      width: 2,
      alpha: 0.6 * t,
    });
  });

  const claw = new Sprite(TEX.steelCore());
  claw.anchor.set(0.5);
  glow.addChild(claw);
  const tether = new Graphics();
  crisp.addChild(tether);

  let hit = false;
  await tweens.to(0.32, (t) => {
    const e = easeOutCubic(t);
    claw.position.set(from.x + (to.x - from.x) * e, from.y + (to.y - from.y) * e);
    claw.scale.set(0.22);
    tether.clear();
    tether
      .moveTo(from.x, from.y)
      .lineTo(claw.x, claw.y)
      .stroke({ color: MAG, width: 2.5, alpha: 0.55 * (1 - e * 0.3) });
    if (!hit && e >= 0.9) {
      hit = true;
      screenShake?.(9, 0.14);
      onImpact?.();
    }
  });

  const clamp = new Graphics();
  crisp.addChild(clamp);
  const burst = new Sprite(TEX.steelGlow());
  burst.anchor.set(0.5);
  burst.position.set(to.x, to.y);
  glow.addChild(burst);

  await tweens.to(0.38, (t) => {
    const e = easeOutCubic(t);
    burst.scale.set(0.3 + e * 0.7);
    burst.alpha = 0.8 * (1 - e);
    clamp.clear();
    const open = 0.9 - e * 0.55;
    clamp
      .arc(to.x, to.y, 26, -open, open)
      .stroke({ color: STEEL, width: 3.5, alpha: 0.85 * (1 - e * 0.4) });
    clamp
      .arc(to.x, to.y, 26, Math.PI - open, Math.PI + open)
      .stroke({ color: STEEL, width: 3.5, alpha: 0.85 * (1 - e * 0.4) });
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI * 2 * i) / 6 + e * 2;
      clamp
        .moveTo(to.x + Math.cos(a) * 8, to.y + Math.sin(a) * 8)
        .lineTo(to.x + Math.cos(a) * (18 + e * 12), to.y + Math.sin(a) * (18 + e * 12))
        .stroke({ color: MAG, width: 1.8, alpha: (1 - e) * 0.75 });
    }
  });

  root.destroy({ children: true });
}
