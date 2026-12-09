import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type Pt = { x: number; y: number };

/** Премиум: хор призраков - эфирный всплеск по полю. */
export async function playPhantomChoirVfx(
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

  const mouth = new Sprite(TEX.illusionGlow());
  mouth.anchor.set(0.5);
  mouth.position.set(origin.x, origin.y);
  glow.addChild(mouth);

  const echoes: Sprite[] = [];
  for (let i = 0; i < 6; i++) {
    const s = new Sprite(TEX.illusionCore());
    s.anchor.set(0.5);
    s.position.set(origin.x, origin.y);
    s.alpha = 0.5;
    glow.addChild(s);
    echoes.push(s);
  }

  await tweens.to(0.28, (t) => {
    mouth.scale.set(0.4 + t * 0.9);
    mouth.alpha = 0.55 + t * 0.4;
    for (let i = 0; i < echoes.length; i++) {
      const a = (Math.PI * 2 * i) / echoes.length + t * 3;
      echoes[i]!.position.set(origin.x + Math.cos(a) * (18 + t * 20), origin.y + Math.sin(a) * (18 + t * 20));
      echoes[i]!.scale.set(0.15 + t * 0.1);
    }
  });

  screenShake?.(8, 0.15);
  const waves = new Graphics();
  crisp.addChild(waves);
  const ghosts: Sprite[] = [];
  for (const p of targets) {
    const s = new Sprite(TEX.illusionGlow());
    s.anchor.set(0.5);
    s.position.set(p.x, p.y);
    s.alpha = 0;
    glow.addChild(s);
    ghosts.push(s);
  }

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
        color: w % 2 ? 0xd8f0ff : 0xc9a0e8,
        width: 4.5 * (1 - local) + 1,
        alpha: (1 - local) * 0.8,
      });
    }
    mouth.scale.set(1.15 + Math.sin(t * 18) * 0.1);
    mouth.alpha = 0.75 * (1 - t * 0.5);
    for (let i = 0; i < echoes.length; i++) {
      const a = (Math.PI * 2 * i) / echoes.length + t * 4;
      const rr = 40 + t * 90;
      echoes[i]!.position.set(origin.x + Math.cos(a) * rr, origin.y + Math.sin(a) * rr);
      echoes[i]!.alpha = (1 - t) * 0.7;
    }
    for (let i = 0; i < ghosts.length; i++) {
      const g = ghosts[i]!;
      const local = Math.max(0, Math.min(1, e * 1.2 - i * 0.035));
      g.scale.set(0.25 + local * 0.6);
      g.alpha = (1 - local * 0.45) * 0.9;
      const p = targets[i]!;
      waves.circle(p.x, p.y, 16 + local * 20).stroke({
        color: 0x8eb8d4,
        width: 2,
        alpha: (1 - local) * 0.6,
      });
    }
  });

  mouth.destroy();
  waves.destroy();
  for (const e of echoes) e.destroy();
  for (const g of ghosts) g.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
