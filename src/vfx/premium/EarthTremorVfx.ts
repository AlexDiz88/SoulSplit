import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type Pt = { x: number; y: number };

/** Премиум: сотрясение по всем врагам (без windup - каст в бою). */
export async function playEarthTremorVfx(
  layer: Container,
  tweens: TweenManager,
  from: Pt,
  targets: Pt[],
  onImpact?: () => void,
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

  const core = new Sprite(TEX.earthGlow());
  core.anchor.set(0.5);
  core.position.set(from.x, from.y);
  glow.addChild(core);

  await tweens.to(0.22, (t) => {
    core.scale.set(0.4 + t * 0.9);
    core.alpha = 0.5 + t * 0.4;
  });

  onImpact?.();
  screenShake?.(12, 0.22);

  const wave = new Graphics();
  crisp.addChild(wave);
  const rings: Sprite[] = [];
  for (const t of targets) {
    const s = new Sprite(TEX.earthCore());
    s.anchor.set(0.5);
    s.blendMode = "add";
    s.position.set(t.x, t.y);
    s.scale.set(0.1);
    glow.addChild(s);
    rings.push(s);
  }

  await tweens.to(0.7, (t) => {
    const e = easeOutCubic(t);
    core.alpha = (1 - e) * 0.55;
    core.scale.set(1.2 + e);
    wave.clear();
    const radius = 40 + e * 220;
    wave.circle(from.x, from.y, radius).stroke({
      color: 0xc4a06a,
      width: 4 * (1 - e) + 1,
      alpha: (1 - e) * 0.7,
    });
    wave.circle(from.x, from.y, radius * 0.7).stroke({
      color: 0xe8d9a8,
      width: 2,
      alpha: (1 - e) * 0.45,
    });
    for (let i = 0; i < targets.length; i++) {
      const pt = targets[i]!;
      const local = Math.max(0, Math.min(1, e * 1.4 - i * 0.04));
      wave.ellipse(pt.x, pt.y + 8, 28 * local, 14 * local).fill({
        color: 0x6a4a28,
        alpha: (1 - local) * 0.45,
      });
      const s = rings[i]!;
      s.scale.set(0.15 + local * 0.45);
      s.alpha = (1 - local * 0.6) * 0.9;
    }
  });

  core.destroy();
  wave.destroy();
  for (const s of rings) s.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
