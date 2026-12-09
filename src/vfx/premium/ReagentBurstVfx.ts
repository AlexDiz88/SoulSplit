import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

/** Премиум: взрыв реагента на цели. */
export async function playReagentBurstVfx(
  layer: Container,
  tweens: TweenManager,
  x: number,
  y: number,
  boosted = false,
  onImpact?: () => void,
  screenShake?: (amp: number, dur: number) => void,
): Promise<void> {
  const root = new Container();
  root.eventMode = "none";
  layer.addChild(root);

  const glow = new Container();
  glow.blendMode = "add";
  glow.filters = [new BlurFilter({ strength: 2.6, quality: 2 })];
  root.addChild(glow);
  const crisp = new Container();
  root.addChild(crisp);

  const spark = new Sprite(TEX.goldGlow());
  spark.anchor.set(0.5);
  spark.tint = 0xc8e86a;
  spark.position.set(x, y);
  glow.addChild(spark);

  await tweens.to(0.12, (t) => {
    spark.scale.set(0.25 + t * 0.6);
    spark.alpha = 0.6 + t * 0.4;
  });

  onImpact?.();
  screenShake?.(boosted ? 10 : 7, boosted ? 0.16 : 0.12);

  const blast = new Graphics();
  crisp.addChild(blast);
  const shards: { g: Graphics; vx: number; vy: number; rot: number }[] = [];
  const count = boosted ? 22 : 14;
  for (let i = 0; i < count; i++) {
    const g = new Graphics();
    const ang = (Math.PI * 2 * i) / count;
    g.moveTo(0, 0)
      .lineTo(12 + Math.random() * 14, 0)
      .lineTo(4, 3)
      .fill({ color: i % 2 ? 0xe8ff90 : 0xffc060, alpha: 0.95 });
    g.position.set(x, y);
    g.rotation = ang;
    crisp.addChild(g);
    const spd = (boosted ? 120 : 80) + Math.random() * 100;
    shards.push({
      g,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd,
      rot: (Math.random() - 0.5) * 10,
    });
  }

  const embers: Sprite[] = [];
  for (let i = 0; i < (boosted ? 16 : 10); i++) {
    const s = new Sprite(TEX.acidGlow());
    s.anchor.set(0.5);
    s.blendMode = "add";
    s.position.set(x, y);
    s.scale.set(0.2);
    glow.addChild(s);
    embers.push(s);
  }

  await tweens.to(0.6, (t) => {
    const e = easeOutCubic(t);
    spark.scale.set(1.2 + e * (boosted ? 2.2 : 1.5));
    spark.alpha = (1 - e) * 0.8;
    blast.clear();
    const R = (boosted ? 48 : 34) * e;
    blast.circle(x, y, R).fill({ color: 0x8aaa55, alpha: (1 - e) * 0.45 });
    blast.circle(x, y, R * 0.55).fill({ color: 0xffe080, alpha: (1 - e) * 0.55 });
    blast.circle(x, y, R).stroke({ color: 0xf0ffc0, width: 4 * (1 - e) + 1, alpha: 1 - e });
    for (const s of shards) {
      s.g.x = x + s.vx * e;
      s.g.y = y + s.vy * e + 30 * e * e;
      s.g.rotation += 0.08;
      s.g.alpha = 1 - e;
    }
    for (let i = 0; i < embers.length; i++) {
      const s = embers[i]!;
      const a = (Math.PI * 2 * i) / embers.length;
      s.x = x + Math.cos(a) * R * 0.9;
      s.y = y + Math.sin(a) * R * 0.9;
      s.scale.set(0.15 + (1 - e) * 0.25);
      s.alpha = (1 - e) * 0.85;
    }
  });

  spark.destroy();
  blast.destroy();
  for (const s of shards) s.g.destroy();
  for (const s of embers) s.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
