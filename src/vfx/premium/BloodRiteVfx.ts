import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type Pt = { x: number; y: number };
const BLOOD = 0xd45454;

/** Премиум: ритуал крови - всплеск по полю. */
export async function playBloodRiteVfx(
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

  const ritual = new Sprite(TEX.bloodGlow());
  ritual.anchor.set(0.5);
  ritual.tint = BLOOD;
  ritual.position.set(origin.x, origin.y);
  glow.addChild(ritual);

  const runes: Sprite[] = [];
  for (let i = 0; i < 6; i++) {
    const s = new Sprite(TEX.bloodGlow());
    s.anchor.set(0.5);
    s.tint = 0xff8080;
    s.position.set(origin.x, origin.y);
    s.alpha = 0.5;
    glow.addChild(s);
    runes.push(s);
  }

  await tweens.to(0.3, (t) => {
    ritual.scale.set(0.4 + t * 0.85);
    ritual.alpha = 0.55 + t * 0.4;
    for (let i = 0; i < runes.length; i++) {
      const a = (Math.PI * 2 * i) / runes.length + t * 2.5;
      runes[i]!.position.set(origin.x + Math.cos(a) * (20 + t * 18), origin.y + Math.sin(a) * (20 + t * 18));
      runes[i]!.scale.set(0.14 + t * 0.08);
    }
  });

  onImpact?.();
  screenShake?.(8, 0.14);

  const waves = new Graphics();
  crisp.addChild(waves);
  const hits: Sprite[] = [];
  for (const p of targets) {
    const s = new Sprite(TEX.bloodGlow());
    s.anchor.set(0.5);
    s.tint = BLOOD;
    s.position.set(p.x, p.y);
    s.alpha = 0;
    glow.addChild(s);
    hits.push(s);
  }

  await tweens.to(0.7, (t) => {
    const e = easeOutCubic(t);
    ritual.alpha = (1 - e) * 0.65;
    ritual.scale.set(1.15 + e * 0.5);
    waves.clear();
    for (let w = 0; w < 3; w++) {
      const local = Math.max(0, Math.min(1, e * 1.25 - w * 0.14));
      if (local <= 0) continue;
      waves.circle(origin.x, origin.y, 30 + local * 200).stroke({
        color: w % 2 ? 0xff8080 : BLOOD,
        width: 3 * (1 - local) + 1,
        alpha: (1 - local) * 0.7,
      });
    }
    for (let i = 0; i < hits.length; i++) {
      const s = hits[i]!;
      const local = Math.max(0, Math.min(1, e * 1.35 - i * 0.05));
      s.scale.set(0.18 + local * 0.5);
      s.alpha = local < 0.5 ? local * 2 * 0.9 : (1 - (local - 0.5) * 2) * 0.9;
    }
    for (const r of runes) {
      r.alpha = (1 - e) * 0.5;
    }
  });

  ritual.destroy();
  waves.destroy();
  for (const r of runes) r.destroy();
  for (const s of hits) s.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
