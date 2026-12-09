import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type Pt = { x: number; y: number };
const COL = 0xa57ad4;

/** Премиум: шепот порчи - волна по всем врагам. */
export async function playBlightWhisperVfx(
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
  glow.filters = [new BlurFilter({ strength: 2.4, quality: 2 })];
  root.addChild(glow);
  const crisp = new Container();
  root.addChild(crisp);

  const core = new Sprite(TEX.witchcraftGlow());
  core.anchor.set(0.5);
  core.position.set(origin.x, origin.y);
  glow.addChild(core);

  await tweens.to(0.35, (t) => {
    core.scale.set(0.4 + t * 1.2);
    core.alpha = 0.4 + t * 0.45;
  });

  onImpact?.();
  screenShake?.(7, 0.14);

  const wave = new Graphics();
  crisp.addChild(wave);
  const orbs = targets.map((p) => {
    const s = new Sprite(TEX.witchcraftCore());
    s.anchor.set(0.5);
    s.blendMode = "add";
    s.position.set(p.x, p.y);
    glow.addChild(s);
    return s;
  });

  await tweens.to(0.85, (t) => {
    const e = easeOutCubic(t);
    core.alpha = (1 - e) * 0.55;
    core.scale.set(1.6 + e * 1.4);
    wave.clear();
    for (let i = 0; i < targets.length; i++) {
      const p = targets[i]!;
      const local = Math.max(0, Math.min(1, e * 1.35 - i * 0.05));
      wave.circle(p.x, p.y, 8 + local * 26).stroke({
        color: COL,
        width: 2.2,
        alpha: (1 - local) * 0.9,
      });
      wave.moveTo(origin.x, origin.y).lineTo(p.x, p.y).stroke({
        color: 0xc9a0e8,
        width: 1.2,
        alpha: (1 - local) * 0.35,
      });
      const o = orbs[i]!;
      o.scale.set(0.2 + local * 0.25);
      o.alpha = (1 - local) * 0.95;
    }
  });

  core.destroy();
  wave.destroy();
  for (const o of orbs) o.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
