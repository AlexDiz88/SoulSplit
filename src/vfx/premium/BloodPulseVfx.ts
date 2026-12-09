import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type Pt = { x: number; y: number };
const BLOOD = 0xd45454;

/** Премиум: пульс крови по всему полю. */
export async function playBloodPulseVfx(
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

  const heart = new Sprite(TEX.bloodGlow());
  heart.anchor.set(0.5);
  heart.tint = BLOOD;
  heart.position.set(origin.x, origin.y);
  glow.addChild(heart);

  await tweens.to(0.28, (t) => {
    const beat = 1 + Math.sin(t * Math.PI * 3) * 0.15;
    heart.scale.set((0.45 + t * 0.7) * beat);
    heart.alpha = 0.55 + t * 0.4;
  });

  onImpact?.();
  screenShake?.(9, 0.16);

  const waves = new Graphics();
  crisp.addChild(waves);
  const sparks: Sprite[] = [];
  for (const p of targets) {
    const s = new Sprite(TEX.bloodGlow());
    s.anchor.set(0.5);
    s.tint = BLOOD;
    s.position.set(p.x, p.y);
    s.alpha = 0;
    glow.addChild(s);
    sparks.push(s);
  }

  await tweens.to(0.75, (t) => {
    const e = easeOutCubic(t);
    heart.alpha = (1 - e) * 0.7;
    heart.scale.set(1.2 + e * 0.6);
    waves.clear();
    for (let w = 0; w < 3; w++) {
      const local = Math.max(0, Math.min(1, e * 1.2 - w * 0.15));
      if (local <= 0) continue;
      waves.circle(origin.x, origin.y, 40 + local * 220).stroke({
        color: w % 2 ? 0xff8080 : BLOOD,
        width: 3.5 * (1 - local) + 1,
        alpha: (1 - local) * 0.7,
      });
    }
    for (let i = 0; i < sparks.length; i++) {
      const s = sparks[i]!;
      const local = Math.max(0, Math.min(1, e * 1.4 - i * 0.04));
      s.scale.set(0.2 + local * 0.55);
      s.alpha = local < 0.5 ? local * 2 * 0.9 : (1 - (local - 0.5) * 2) * 0.9;
    }
  });

  heart.destroy();
  waves.destroy();
  for (const s of sparks) s.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
