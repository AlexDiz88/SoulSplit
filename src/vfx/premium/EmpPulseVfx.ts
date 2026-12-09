import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type Pt = { x: number; y: number };

const STEEL = 0xa8b0bc;
const EMP = 0x90d0ff;

/** Премиум: импульс разряда по всему полю (после каста). */
export async function playEmpPulseVfx(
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

  const core = new Sprite(TEX.steelGlow());
  core.anchor.set(0.5);
  core.position.set(origin.x, origin.y);
  glow.addChild(core);
  const arcs = new Graphics();
  crisp.addChild(arcs);

  await tweens.to(0.25, (t) => {
    core.scale.set(0.4 + t * 0.9);
    core.alpha = 0.55 + t * 0.4;
    arcs.clear();
    for (let i = 0; i < 8; i++) {
      const a = (Math.PI * 2 * i) / 8 + t * 4;
      arcs
        .moveTo(origin.x + Math.cos(a) * 10, origin.y + Math.sin(a) * 10)
        .lineTo(origin.x + Math.cos(a) * (22 + t * 18), origin.y + Math.sin(a) * (22 + t * 18))
        .stroke({ color: EMP, width: 2, alpha: 0.55 + t * 0.35 });
    }
  });

  screenShake?.(10, 0.18);
  const sparks = targets.map((p) => {
    const s = new Sprite(TEX.steelCore());
    s.anchor.set(0.5);
    s.position.set(p.x, p.y);
    s.alpha = 0;
    glow.addChild(s);
    return s;
  });
  const wave = new Graphics();
  crisp.addChild(wave);

  let hit = false;
  await tweens.to(0.75, (t) => {
    const e = easeOutCubic(t);
    if (!hit && e >= 0.38) {
      hit = true;
      onImpact?.();
    }
    wave.clear();
    for (let w = 0; w < 5; w++) {
      const local = Math.max(0, Math.min(1, e * 1.35 - w * 0.12));
      if (local <= 0) continue;
      wave.circle(origin.x, origin.y, 24 + local * 200).stroke({
        color: w % 2 ? EMP : STEEL,
        width: 4 * (1 - local) + 1,
        alpha: (1 - local) * 0.8,
      });
    }
    for (let i = 0; i < sparks.length; i++) {
      const local = Math.max(0, Math.min(1, e * 1.4 - 0.2 - i * 0.03));
      sparks[i]!.alpha = local * 0.9;
      sparks[i]!.scale.set(0.15 + local * 0.25);
    }
    core.alpha = 0.9 * (1 - e * 0.7);
  });

  await tweens.to(0.18, (t) => {
    for (const s of sparks) s.alpha *= 1 - t;
    wave.alpha = 1 - t;
    core.alpha *= 1 - t;
  });
  root.destroy({ children: true });
}
