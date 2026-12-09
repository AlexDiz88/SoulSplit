import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type Pt = { x: number; y: number };

const COL = 0xefe6c8;

/** Премиум: глухой раскат - волна по полю (каст уже в бою). */
export async function playDeafeningPealVfx(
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
  glow.filters = [new BlurFilter({ strength: 2.3, quality: 2 })];
  root.addChild(glow);
  const crisp = new Container();
  root.addChild(crisp);

  const mouth = new Sprite(TEX.lightningGlow());
  mouth.anchor.set(0.5);
  mouth.tint = COL;
  mouth.position.set(origin.x, origin.y);
  glow.addChild(mouth);

  await tweens.to(0.2, (t) => {
    mouth.scale.set(0.35 + t * 0.7);
    mouth.alpha = 0.55 + t * 0.4;
  });

  screenShake?.(10, 0.16);
  const waves = new Graphics();
  crisp.addChild(waves);
  const ghosts: Sprite[] = [];
  for (const p of targets) {
    const s = new Sprite(TEX.lightningCore());
    s.anchor.set(0.5);
    s.tint = COL;
    s.position.set(p.x, p.y);
    s.alpha = 0;
    glow.addChild(s);
    ghosts.push(s);
  }

  let impactDone = false;
  await tweens.to(0.85, (t) => {
    const e = easeOutCubic(t);
    if (!impactDone && e >= 0.38) {
      impactDone = true;
      onImpact?.();
    }
    waves.clear();
    for (let w = 0; w < 7; w++) {
      const local = Math.max(0, Math.min(1, e * 1.35 - w * 0.12));
      if (local <= 0) continue;
      const r = 22 + local * 190;
      waves.circle(origin.x, origin.y, r).stroke({
        color: w % 2 ? COL : 0xffffff,
        width: 4.5 * (1 - local) + 1,
        alpha: (1 - local) * 0.8,
      });
    }
    mouth.scale.set(1.1 + Math.sin(t * 18) * 0.1);
    mouth.alpha = 0.75 * (1 - t * 0.5);
    for (let i = 0; i < ghosts.length; i++) {
      const g = ghosts[i]!;
      const local = Math.max(0, Math.min(1, e * 1.2 - i * 0.035));
      g.scale.set(0.2 + local * 0.5);
      g.alpha = (1 - local * 0.45) * 0.9;
      const p = targets[i]!;
      waves.circle(p.x, p.y, 14 + local * 18).stroke({
        color: COL,
        width: 2,
        alpha: (1 - local) * 0.65,
      });
    }
  });

  mouth.destroy();
  waves.destroy();
  for (const g of ghosts) g.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
