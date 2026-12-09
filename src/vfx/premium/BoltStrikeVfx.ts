import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type Pt = { x: number; y: number };

const STEEL = 0xa8b0bc;
const STEEL_HOT = 0xe8ecf2;

/** Премиум: тяжёлый болт - заряд шестерён → снаряд → удар стали. */
export async function playBoltStrikeVfx(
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
  glow.filters = [new BlurFilter({ strength: 2.1, quality: 2 })];
  root.addChild(glow);
  const crisp = new Container();
  root.addChild(crisp);

  const charge = new Sprite(TEX.steelGlow());
  charge.anchor.set(0.5);
  charge.position.set(from.x, from.y);
  glow.addChild(charge);
  const gears = new Graphics();
  crisp.addChild(gears);

  await tweens.to(0.28, (t) => {
    charge.scale.set(0.2 + t * 0.55);
    charge.alpha = 0.45 + t * 0.5;
    gears.clear();
    for (let i = 0; i < 8; i++) {
      const a = (Math.PI * 2 * i) / 8 + t * 5;
      const r = 12 + t * 14;
      gears
        .moveTo(from.x + Math.cos(a) * r, from.y + Math.sin(a) * r)
        .lineTo(from.x + Math.cos(a) * (r + 8), from.y + Math.sin(a) * (r + 8))
        .stroke({ color: STEEL_HOT, width: 2, alpha: 0.7 * t });
    }
  });
  gears.destroy();

  const bolt = new Sprite(TEX.steelCore());
  bolt.anchor.set(0.5);
  bolt.blendMode = "add";
  glow.addChild(bolt);
  const shaft = new Graphics();
  crisp.addChild(shaft);
  const trail: Sprite[] = [];
  for (let i = 0; i < 7; i++) {
    const s = new Sprite(TEX.steelCore());
    s.anchor.set(0.5);
    s.scale.set(0.08);
    s.alpha = 0;
    glow.addChild(s);
    trail.push(s);
  }

  let impactDone = false;
  await tweens.to(0.38, (t) => {
    const e = easeOutCubic(t);
    const x = from.x + (to.x - from.x) * e;
    const y = from.y + (to.y - from.y) * e;
    bolt.position.set(x, y);
    bolt.scale.set(0.28 + (1 - e) * 0.12);
    bolt.rotation = Math.atan2(to.y - from.y, to.x - from.x);
    shaft.clear();
    shaft
      .moveTo(from.x, from.y)
      .lineTo(x, y)
      .stroke({ color: STEEL, width: 3 * (1 - e * 0.5), alpha: 0.45 * (1 - e) });
    for (let i = 0; i < trail.length; i++) {
      const k = Math.max(0, e - i * 0.06);
      trail[i]!.position.set(
        from.x + (to.x - from.x) * k,
        from.y + (to.y - from.y) * k,
      );
      trail[i]!.alpha = (1 - i / trail.length) * 0.55 * (1 - e);
      trail[i]!.scale.set(0.12 * (1 - i / trail.length));
    }
    if (!impactDone && e >= 0.92) {
      impactDone = true;
      screenShake?.(10, 0.16);
      onImpact?.();
    }
  });

  const burst = new Sprite(TEX.steelGlow());
  burst.anchor.set(0.5);
  burst.position.set(to.x, to.y);
  glow.addChild(burst);
  const shards = new Graphics();
  crisp.addChild(shards);
  await tweens.to(0.35, (t) => {
    burst.scale.set(0.35 + t * 0.9);
    burst.alpha = 0.85 * (1 - t);
    shards.clear();
    for (let i = 0; i < 12; i++) {
      const a = (Math.PI * 2 * i) / 12;
      const r = 8 + t * 42;
      shards
        .moveTo(to.x + Math.cos(a) * 4, to.y + Math.sin(a) * 4)
        .lineTo(to.x + Math.cos(a) * r, to.y + Math.sin(a) * r)
        .stroke({ color: i % 2 ? STEEL_HOT : STEEL, width: 2, alpha: (1 - t) * 0.85 });
    }
  });

  root.destroy({ children: true });
}
