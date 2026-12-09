import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type Pt = { x: number; y: number };
const COL = 0xa3b56a;

/** Премиум: сигнал загона по всем врагам. */
export async function playDriveCallVfx(
  layer: Container,
  tweens: TweenManager,
  origin: Pt,
  targets: Pt[],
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

  const horn = new Sprite(TEX.huntGlow());
  horn.anchor.set(0.5);
  horn.position.set(origin.x, origin.y);
  glow.addChild(horn);

  await tweens.to(0.28, (t) => {
    horn.scale.set(0.35 + t * 0.8);
    horn.alpha = 0.5 + t * 0.45;
  });

  onImpact?.();
  screenShake?.(8, 0.14);

  const waves = new Graphics();
  crisp.addChild(waves);
  const darts: { s: Sprite; from: Pt; to: Pt }[] = [];
  for (const t of targets) {
    const s = new Sprite(TEX.huntCore());
    s.anchor.set(0.5);
    glow.addChild(s);
    darts.push({ s, from: origin, to: t });
  }

  await tweens.to(0.7, (t) => {
    const e = easeOutCubic(t);
    waves.clear();
    for (let w = 0; w < 4; w++) {
      const local = Math.max(0, Math.min(1, e * 1.35 - w * 0.16));
      if (local <= 0) continue;
      waves.circle(origin.x, origin.y, 30 + local * 140 + w * 18).stroke({
        color: COL,
        width: 3 * (1 - local * 0.5),
        alpha: (1 - local) * 0.55,
      });
    }
    for (const d of darts) {
      d.s.x = d.from.x + (d.to.x - d.from.x) * e;
      d.s.y = d.from.y + (d.to.y - d.from.y) * e;
      d.s.scale.set(0.18 + Math.sin(t * 20) * 0.04);
      d.s.alpha = 0.9 * (1 - e * 0.35);
    }
    horn.alpha = 0.8 * (1 - e * 0.7);
  });

  root.destroy({ children: true });
}
