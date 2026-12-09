import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type Pt = { x: number; y: number };

/** Премиум: удар в цель + скрытый клон в соседа. */
export async function playBlindsideVfx(
  layer: Container,
  tweens: TweenManager,
  from: Pt,
  primary: Pt,
  secondary: Pt | null,
  onPrimary?: () => void,
  onSecondary?: () => void,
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

  const charge = new Sprite(TEX.illusionGlow());
  charge.anchor.set(0.5);
  charge.position.set(from.x, from.y);
  glow.addChild(charge);
  await tweens.to(0.22, (t) => {
    charge.scale.set(0.25 + t * 0.55);
    charge.alpha = 0.5 + t * 0.4;
  });

  const main = new Sprite(TEX.illusionCore());
  main.anchor.set(0.5);
  glow.addChild(main);
  const clone = secondary ? new Sprite(TEX.illusionGlow()) : null;
  if (clone) {
    clone.anchor.set(0.5);
    clone.alpha = 0.55;
    glow.addChild(clone);
  }
  const trails = new Graphics();
  crisp.addChild(trails);

  const dist = Math.hypot(primary.x - from.x, primary.y - from.y);
  const dur = Math.max(0.16, dist / 1100);

  await tweens.to(dur, (t) => {
    const x = from.x + (primary.x - from.x) * t;
    const y = from.y + (primary.y - from.y) * t;
    main.position.set(x, y);
    main.scale.set(0.3 + Math.sin(t * 24) * 0.05);
    main.rotation = Math.atan2(primary.y - from.y, primary.x - from.x);
    if (clone && secondary) {
      clone.position.set(
        from.x + (secondary.x - from.x) * t,
        from.y + (secondary.y - from.y) * t + Math.sin(t * 30) * 5,
      );
      clone.scale.set(0.38);
    }
    trails.clear();
    trails.moveTo(from.x, from.y).lineTo(x, y).stroke({ color: 0x8eb8d4, width: 2, alpha: 0.35 });
    if (clone && secondary) {
      trails
        .moveTo(from.x, from.y)
        .lineTo(clone.x, clone.y)
        .stroke({ color: 0xc9a0e8, width: 1.5, alpha: 0.3 });
    }
    charge.alpha = (1 - t) * 0.5;
  });

  onPrimary?.();
  onSecondary?.();
  screenShake?.(6, 0.11);

  charge.destroy();
  main.destroy();
  clone?.destroy();
  trails.destroy();

  const burst = new Graphics();
  crisp.addChild(burst);
  const bits: Sprite[] = [];
  const points = secondary ? [primary, secondary] : [primary];
  for (const p of points) {
    for (let i = 0; i < 8; i++) {
      const s = new Sprite(TEX.illusionCore());
      s.anchor.set(0.5);
      s.position.set(p.x, p.y);
      glow.addChild(s);
      bits.push(s);
    }
  }

  await tweens.to(0.38, (t) => {
    const e = easeOutCubic(t);
    burst.clear();
    for (const p of points) {
      burst.circle(p.x, p.y, 10 + e * 26).stroke({ color: 0xd8f0ff, width: 2, alpha: 1 - e });
    }
    let bi = 0;
    for (const p of points) {
      for (let i = 0; i < 8; i++) {
        const a = (Math.PI * 2 * i) / 8;
        const s = bits[bi++]!;
        s.x = p.x + Math.cos(a) * (30 + i * 4) * e;
        s.y = p.y + Math.sin(a) * (30 + i * 4) * e;
        s.alpha = 1 - e;
        s.scale.set(0.1 * (1 - e));
      }
    }
  });

  burst.destroy();
  for (const s of bits) s.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
