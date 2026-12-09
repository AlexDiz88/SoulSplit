import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type Pt = { x: number; y: number };
const STEALTH = 0x9b7bb8;
const STEALTH_LIGHT = 0xd4c0e8;

/** Премиум: шёпот клинков - волна по полю (каст уже в бою). */
export async function playBladeWhisperVfx(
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

  const mouth = new Sprite(TEX.shadowGlow());
  mouth.anchor.set(0.5);
  mouth.position.set(origin.x, origin.y);
  mouth.tint = STEALTH;
  glow.addChild(mouth);

  const echoes: Sprite[] = [];
  for (let i = 0; i < 6; i++) {
    const s = new Sprite(TEX.shadowGlow());
    s.anchor.set(0.5);
    s.tint = STEALTH_LIGHT;
    s.position.set(origin.x, origin.y);
    s.alpha = 0.5;
    glow.addChild(s);
    echoes.push(s);
  }

  await tweens.to(0.26, (t) => {
    mouth.scale.set(0.4 + t * 0.9);
    mouth.alpha = 0.55 + t * 0.4;
    for (let i = 0; i < echoes.length; i++) {
      const a = (Math.PI * 2 * i) / echoes.length + t * 3;
      echoes[i]!.position.set(
        origin.x + Math.cos(a) * (18 + t * 20),
        origin.y + Math.sin(a) * (18 + t * 20),
      );
      echoes[i]!.scale.set(0.15 + t * 0.1);
    }
  });

  screenShake?.(8, 0.14);
  const waves = new Graphics();
  crisp.addChild(waves);
  const blades: Sprite[] = [];
  for (const p of targets) {
    const s = new Sprite(TEX.shadowGlow());
    s.anchor.set(0.5);
    s.tint = STEALTH_LIGHT;
    s.position.set(p.x, p.y);
    s.alpha = 0;
    glow.addChild(s);
    blades.push(s);
  }

  let impactDone = false;
  await tweens.to(0.82, (t) => {
    const e = easeOutCubic(t);
    if (!impactDone && e >= 0.4) {
      impactDone = true;
      onImpact?.();
    }
    waves.clear();
    for (let w = 0; w < 7; w++) {
      const local = Math.max(0, Math.min(1, e * 1.35 - w * 0.12));
      if (local <= 0) continue;
      const r = 22 + local * 185;
      waves.circle(origin.x, origin.y, r).stroke({
        color: w % 2 ? STEALTH_LIGHT : STEALTH,
        width: 4.2 * (1 - local) + 1,
        alpha: (1 - local) * 0.8,
      });
    }
    for (let i = 0; i < blades.length; i++) {
      const local = Math.max(0, Math.min(1, e * 1.5 - i * 0.04));
      const b = blades[i]!;
      b.alpha = local * 0.85;
      b.scale.set(0.2 + local * 0.35);
      b.rotation = local * 2 + i;
    }
    mouth.alpha = (1 - e) * 0.7;
  });

  if (!impactDone) onImpact?.();

  mouth.destroy();
  waves.destroy();
  for (const s of echoes) s.destroy();
  for (const s of blades) s.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
