import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type Pt = { x: number; y: number };

const COL = 0x6aaa62;
const HOT = 0xb8e0a0;

/** Премиум: шип терновника - снаряд с ядовитым уколом. */
export async function playBriarStingVfx(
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

  const charge = new Sprite(TEX.natureGlow());
  charge.anchor.set(0.5);
  charge.position.set(from.x, from.y);
  glow.addChild(charge);
  const thorns = new Graphics();
  crisp.addChild(thorns);

  await tweens.to(0.2, (t) => {
    charge.scale.set(0.2 + t * 0.45);
    charge.alpha = 0.45 + t * 0.45;
    thorns.clear();
    for (let i = 0; i < 5; i++) {
      const a = (Math.PI * 2 * i) / 5 + t * 3;
      thorns
        .moveTo(from.x, from.y)
        .lineTo(from.x + Math.cos(a) * (10 + t * 14), from.y + Math.sin(a) * (10 + t * 14))
        .stroke({ color: COL, width: 2, alpha: 0.5 + t * 0.4 });
    }
  });

  const tip = new Sprite(TEX.natureCore());
  tip.anchor.set(0.5);
  glow.addChild(tip);
  const trail = new Graphics();
  crisp.addChild(trail);
  const ang = Math.atan2(to.y - from.y, to.x - from.x);

  let hit = false;
  await tweens.to(0.3, (t) => {
    const e = easeOutCubic(t);
    tip.position.set(from.x + (to.x - from.x) * e, from.y + (to.y - from.y) * e);
    tip.rotation = ang;
    tip.scale.set(0.22);
    tip.alpha = 0.95;
    trail.clear();
    trail
      .moveTo(from.x, from.y)
      .lineTo(tip.x, tip.y)
      .stroke({ color: HOT, width: 2.5, alpha: 0.55 * (1 - e * 0.4) });
    for (let i = 0; i < 3; i++) {
      const f = Math.max(0, e - i * 0.08);
      const px = from.x + (to.x - from.x) * f;
      const py = from.y + (to.y - from.y) * f;
      trail.circle(px, py, 3).fill({ color: COL, alpha: 0.35 * (1 - f) });
    }
    if (!hit && e >= 0.9) {
      hit = true;
      screenShake?.(7, 0.12);
      onImpact?.();
    }
  });

  const burst = new Sprite(TEX.natureGlow());
  burst.anchor.set(0.5);
  burst.position.set(to.x, to.y);
  glow.addChild(burst);
  const splash = new Graphics();
  crisp.addChild(splash);

  await tweens.to(0.35, (t) => {
    const e = easeOutCubic(t);
    burst.scale.set(0.3 + e * 0.7);
    burst.alpha = 0.85 * (1 - e);
    tip.alpha = 1 - e;
    splash.clear();
    for (let i = 0; i < 7; i++) {
      const a = (Math.PI * 2 * i) / 7;
      const r = 8 + e * 22;
      splash
        .moveTo(to.x + Math.cos(a) * 4, to.y + Math.sin(a) * 4)
        .lineTo(to.x + Math.cos(a) * r, to.y + Math.sin(a) * r)
        .stroke({ color: i % 2 ? HOT : COL, width: 2, alpha: (1 - e) * 0.85 });
    }
  });

  root.destroy({ children: true });
}
