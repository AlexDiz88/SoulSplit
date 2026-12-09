import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type Pt = { x: number; y: number };

const NECRO = 0x8aaa78;
const NECRO_HOT = 0xc8e0b0;

/** Премиум: шёпот могилы по всем врагам. */
export async function playGraveWhisperVfx(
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

  const wave = new Graphics();
  crisp.addChild(wave);
  const motes: Sprite[] = targets.map((p) => {
    const s = new Sprite(TEX.necroCore());
    s.anchor.set(0.5);
    s.blendMode = "add";
    s.position.set(p.x, p.y);
    s.scale.set(0.08);
    s.alpha = 0;
    glow.addChild(s);
    return s;
  });

  await tweens.to(0.45, (t) => {
    const e = easeOutCubic(t);
    wave.clear();
    wave.circle(origin.x, origin.y, 20 + e * 90).stroke({
      color: NECRO,
      width: 3 * (1 - e) + 1,
      alpha: 0.85 * (1 - e),
    });
    for (let i = 0; i < targets.length; i++) {
      const p = targets[i]!;
      const local = Math.max(0, Math.min(1, e * 1.4 - i * 0.05));
      wave.moveTo(origin.x, origin.y).lineTo(p.x, p.y).stroke({
        color: NECRO_HOT,
        width: 1.5,
        alpha: local * 0.4,
      });
      const s = motes[i]!;
      s.alpha = local * 0.9;
      s.scale.set(0.12 + local * 0.35);
    }
  });

  onImpact?.();
  screenShake?.(7, 0.14);

  await tweens.to(0.4, (t) => {
    for (const s of motes) {
      s.alpha = (1 - t) * 0.85;
      s.scale.set(0.45 + t * 0.3);
    }
    wave.clear();
    wave.circle(origin.x, origin.y, 110 + t * 40).stroke({
      color: NECRO,
      width: 2,
      alpha: (1 - t) * 0.35,
    });
  });

  wave.destroy();
  for (const s of motes) s.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
