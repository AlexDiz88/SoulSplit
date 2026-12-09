import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type Pt = { x: number; y: number };

/** Премиум: звезда разлома - 4 диагональных луча. */
export async function playRiftStarVfx(
  layer: Container,
  tweens: TweenManager,
  anchor: Pt,
  rays: Pt[],
  cellSize = 124,
  screenShake?: (amp: number, dur: number) => void,
): Promise<void> {
  const root = new Container();
  root.eventMode = "none";
  layer.addChild(root);
  const glow = new Container();
  glow.blendMode = "add";
  glow.filters = [new BlurFilter({ strength: 2.4, quality: 2 })];
  root.addChild(glow);
  const crisp = new Container();
  root.addChild(crisp);

  const core = new Sprite(TEX.arcaneGlow());
  core.anchor.set(0.5);
  core.position.set(anchor.x, anchor.y);
  glow.addChild(core);
  await tweens.to(0.18, (t) => {
    core.scale.set(0.35 + t * 0.7);
    core.alpha = 0.55 + t * 0.4;
  });
  screenShake?.(8, 0.14);

  const beams = new Graphics();
  crisp.addChild(beams);
  const bursts: Sprite[] = [];
  for (const r of rays) {
    const s = new Sprite(TEX.arcaneCore());
    s.anchor.set(0.5);
    s.blendMode = "add";
    s.position.set(r.x, r.y);
    glow.addChild(s);
    bursts.push(s);
  }

  await tweens.to(0.7, (t) => {
    const e = easeOutCubic(t);
    core.alpha = (1 - e) * 0.7;
    beams.clear();
    for (let i = 0; i < rays.length; i++) {
      const r = rays[i]!;
      const local = Math.max(0, Math.min(1, e * 1.35 - i * 0.05));
      beams.moveTo(anchor.x, anchor.y).lineTo(r.x, r.y).stroke({
        color: 0xe8c0ff,
        width: 5 * (1 - local) + 1.5,
        alpha: local * 0.85,
      });
      beams.circle(r.x, r.y, cellSize * 0.32 * local).fill({
        color: 0xc45ad4,
        alpha: (1 - local) * 0.4,
      });
      beams.circle(r.x, r.y, cellSize * 0.32 * local).stroke({
        color: 0xf4e8ff,
        width: 2,
        alpha: 1 - local,
      });
      const b = bursts[i]!;
      b.scale.set(0.2 + local * 0.35);
      b.alpha = (1 - local * 0.7) * 0.9;
    }
  });

  core.destroy();
  beams.destroy();
  for (const b of bursts) b.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
