import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type Pt = { x: number; y: number };
const COL = 0xc9b896;

/** Премиум: топот титана - удар по ряду из трёх клеток. */
export async function playTitanStompVfx(
  layer: Container,
  tweens: TweenManager,
  origin: Pt,
  targets: Pt[],
  cellSize = 124,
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

  const foot = new Sprite(TEX.metalGlow());
  foot.anchor.set(0.5);
  foot.tint = COL;
  foot.position.set(origin.x, origin.y - 40);
  glow.addChild(foot);

  await tweens.to(0.16, (t) => {
    foot.y = origin.y - 40 + t * 28;
    foot.scale.set(0.35 + t * 0.55);
    foot.alpha = 0.55 + t * 0.4;
  });

  screenShake?.(11, 0.18);
  onImpact?.();

  const cracks = new Graphics();
  crisp.addChild(cracks);
  const rings = new Graphics();
  crisp.addChild(rings);
  const dust: Sprite[] = [];
  for (const c of targets) {
    const s = new Sprite(TEX.goldGlow());
    s.anchor.set(0.5);
    s.tint = COL;
    s.position.set(c.x, c.y);
    s.alpha = 0;
    glow.addChild(s);
    dust.push(s);
  }

  await tweens.to(0.7, (t) => {
    const e = easeOutCubic(t);
    foot.alpha = (1 - e) * 0.6;
    foot.scale.set(0.9 + e * 0.6);
    cracks.clear();
    rings.clear();
    for (let i = 0; i < targets.length; i++) {
      const c = targets[i]!;
      const local = Math.max(0, Math.min(1, e * 1.3 - i * 0.08));
      if (local <= 0) continue;
      const half = cellSize * 0.42;
      cracks.roundRect(c.x - half, c.y - half, half * 2, half * 2, 8).fill({
        color: COL,
        alpha: 0.12 + local * 0.2,
      });
      for (let k = 0; k < 4; k++) {
        const a = (Math.PI * 2 * k) / 4 + t;
        cracks
          .moveTo(c.x, c.y)
          .lineTo(c.x + Math.cos(a) * half * local, c.y + Math.sin(a) * half * local)
          .stroke({ color: 0xffe6a0, width: 2, alpha: (1 - local) * 0.8 });
      }
      rings.circle(c.x, c.y, 10 + local * 28).stroke({
        color: COL,
        width: 2.5 * (1 - local) + 1,
        alpha: 1 - local,
      });
      const d = dust[i]!;
      d.scale.set(0.25 + local * 0.7);
      d.alpha = (1 - local * 0.5) * 0.85;
    }
  });

  foot.destroy();
  cracks.destroy();
  rings.destroy();
  for (const s of dust) s.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
