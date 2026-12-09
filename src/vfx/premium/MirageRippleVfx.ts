import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type Pt = { x: number; y: number };

/** Премиум: волна миражей по всему полю. */
export async function playMirageRippleVfx(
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

  const pulse = new Sprite(TEX.illusionGlow());
  pulse.anchor.set(0.5);
  pulse.position.set(origin.x, origin.y);
  glow.addChild(pulse);
  const waves = new Graphics();
  crisp.addChild(waves);
  const ghosts: Sprite[] = [];
  for (const p of targets) {
    const s = new Sprite(TEX.illusionCore());
    s.anchor.set(0.5);
    s.position.set(p.x, p.y);
    s.alpha = 0;
    glow.addChild(s);
    ghosts.push(s);
  }

  await tweens.to(0.22, (t) => {
    pulse.scale.set(0.4 + t * 0.8);
    pulse.alpha = 0.55 + t * 0.4;
  });

  screenShake?.(7, 0.14);
  let impactDone = false;

  await tweens.to(0.78, (t) => {
    const e = easeOutCubic(t);
    if (!impactDone && e >= 0.42) {
      impactDone = true;
      onImpact?.();
    }
    waves.clear();
    for (let w = 0; w < 6; w++) {
      const local = Math.max(0, Math.min(1, e * 1.4 - w * 0.14));
      if (local <= 0) continue;
      const r = 20 + local * 170;
      waves.circle(origin.x, origin.y, r).stroke({
        color: w % 2 ? 0xd8f0ff : 0x8eb8d4,
        width: 4 * (1 - local) + 1,
        alpha: (1 - local) * 0.75,
      });
    }
    pulse.scale.set(1.1 + Math.sin(t * 20) * 0.08);
    pulse.alpha = 0.7 * (1 - t * 0.55);
    for (let i = 0; i < ghosts.length; i++) {
      const g = ghosts[i]!;
      const local = Math.max(0, Math.min(1, e * 1.25 - i * 0.04));
      g.scale.set(0.2 + local * 0.55);
      g.alpha = (1 - local * 0.5) * 0.85;
      g.rotation = t * 2 + i;
      const p = targets[i]!;
      waves.circle(p.x, p.y, 14 + local * 18).stroke({
        color: 0xc9a0e8,
        width: 2,
        alpha: (1 - local) * 0.55,
      });
    }
  });

  pulse.destroy();
  waves.destroy();
  for (const g of ghosts) g.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
