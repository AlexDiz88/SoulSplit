import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type Pt = { x: number; y: number };
const FIRE = 0xff7a3d;

/** Премиум: адский зной - волна жара по полю. */
export async function playHellishHeatVfx(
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

  const core = new Sprite(TEX.fireGlow());
  core.anchor.set(0.5);
  core.position.set(origin.x, origin.y);
  core.tint = FIRE;
  glow.addChild(core);

  const sparks: Sprite[] = [];
  for (let i = 0; i < 8; i++) {
    const s = new Sprite(TEX.fireCore());
    s.anchor.set(0.5);
    s.tint = FIRE;
    s.position.set(origin.x, origin.y);
    glow.addChild(s);
    sparks.push(s);
  }

  await tweens.to(0.28, (t) => {
    core.scale.set(0.4 + t * 1.0);
    core.alpha = 0.55 + t * 0.4;
    for (let i = 0; i < sparks.length; i++) {
      const a = (Math.PI * 2 * i) / sparks.length + t * 3;
      sparks[i]!.position.set(
        origin.x + Math.cos(a) * (16 + t * 24),
        origin.y + Math.sin(a) * (16 + t * 24),
      );
      sparks[i]!.scale.set(0.14 + t * 0.1);
    }
  });

  screenShake?.(8, 0.15);
  const waves = new Graphics();
  crisp.addChild(waves);
  const ghosts: Sprite[] = [];
  for (const p of targets) {
    const s = new Sprite(TEX.fireGlow());
    s.anchor.set(0.5);
    s.tint = FIRE;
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
        color: w % 2 ? FIRE : 0xffc090,
        width: 4.5 * (1 - local) + 1,
        alpha: (1 - local) * 0.8,
      });
    }
    core.scale.set(1.2 + Math.sin(t * 14) * 0.1);
    core.alpha = 0.65 * (1 - e * 0.7);
    for (let i = 0; i < ghosts.length; i++) {
      const g = ghosts[i]!;
      const local = Math.max(0, Math.min(1, e * 1.4 - i * 0.04));
      g.scale.set(0.35 + local * 0.55);
      g.alpha = local * (1 - e * 0.5);
    }
  });

  core.destroy();
  waves.destroy();
  for (const s of sparks) s.destroy();
  for (const g of ghosts) g.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
