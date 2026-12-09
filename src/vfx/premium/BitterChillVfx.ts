import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type Pt = { x: number; y: number };

const ICE = 0x7ec8e8;
const ICE_LIGHT = 0xe8f7ff;
const ICE_MID = 0xa8e6ff;

/**
 * Премиум: стужа - волна инея по полю (без windup: каст уже в бою).
 */
export async function playBitterChillVfx(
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

  const mouth = new Sprite(TEX.iceGlow());
  mouth.anchor.set(0.5);
  mouth.position.set(origin.x, origin.y);
  glow.addChild(mouth);

  const flakes: Sprite[] = [];
  for (let i = 0; i < 6; i++) {
    const s = new Sprite(TEX.iceCore());
    s.anchor.set(0.5);
    s.position.set(origin.x, origin.y);
    s.alpha = 0.5;
    glow.addChild(s);
    flakes.push(s);
  }

  await tweens.to(0.28, (t) => {
    mouth.scale.set(0.4 + t * 0.9);
    mouth.alpha = 0.55 + t * 0.4;
    for (let i = 0; i < flakes.length; i++) {
      const a = (Math.PI * 2 * i) / flakes.length + t * 3;
      flakes[i]!.position.set(
        origin.x + Math.cos(a) * (18 + t * 20),
        origin.y + Math.sin(a) * (18 + t * 20),
      );
      flakes[i]!.scale.set(0.15 + t * 0.1);
    }
  });

  screenShake?.(8, 0.15);
  const waves = new Graphics();
  crisp.addChild(waves);
  const ghosts: Sprite[] = [];
  for (const p of targets) {
    const s = new Sprite(TEX.iceGlow());
    s.anchor.set(0.5);
    s.position.set(p.x, p.y);
    s.alpha = 0;
    glow.addChild(s);
    ghosts.push(s);
  }
  const snowG = new Graphics();
  crisp.addChild(snowG);

  let impactDone = false;
  await tweens.to(0.85, (t) => {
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
        color: w % 2 ? ICE_LIGHT : ICE,
        width: 4.5 * (1 - local) + 1,
        alpha: (1 - local) * 0.8,
      });
    }
    snowG.clear();
    for (let i = 0; i < ghosts.length; i++) {
      const g = ghosts[i]!;
      const local = Math.max(0, Math.min(1, e * 1.4 - i * 0.05));
      g.alpha = local * (1 - e * 0.55);
      g.scale.set(0.35 + local * 0.55);
      const p = targets[i]!;
      snowG.position.set(0, 0);
      snowG.moveTo(0, 0);
      const size = 8 + local * 10;
      const alpha = (1 - e) * 0.7;
      for (let arm = 0; arm < 6; arm++) {
        const a = (Math.PI * 2 * arm) / 6;
        snowG
          .moveTo(p.x, p.y)
          .lineTo(p.x + Math.cos(a) * size, p.y + Math.sin(a) * size)
          .stroke({ color: ICE_MID, width: 1.5, alpha });
      }
      snowG.circle(p.x, p.y, size * 0.14).fill({ color: ICE_MID, alpha });
    }
  });

  mouth.destroy();
  for (const s of flakes) s.destroy();
  waves.destroy();
  snowG.destroy();
  for (const g of ghosts) g.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
