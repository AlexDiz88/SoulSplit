import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type Pt = { x: number; y: number };

/** Премиум "Рев стаи": ударная волна рыка по полю. */
export async function playPackRoarVfx(
  layer: Container,
  tweens: TweenManager,
  origin: Pt,
  targets: Pt[],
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

  const mouth = new Sprite(TEX.goldGlow());
  mouth.anchor.set(0.5);
  mouth.tint = 0xd08a45;
  mouth.position.set(origin.x, origin.y);
  glow.addChild(mouth);

  await tweens.to(0.22, (t) => {
    mouth.scale.set(0.35 + t * 0.7);
    mouth.alpha = 0.55 + t * 0.4;
  });

  screenShake?.(8, 0.14);

  const waves = new Graphics();
  crisp.addChild(waves);
  const fangs: { g: Graphics; a: number; spd: number }[] = [];
  for (let i = 0; i < 14; i++) {
    const g = new Graphics();
    g.moveTo(0, -6)
      .lineTo(3, 2)
      .lineTo(0, 10)
      .lineTo(-3, 2)
      .closePath()
      .fill({ color: 0xffe0b0, alpha: 0.9 });
    crisp.addChild(g);
    fangs.push({ g, a: (Math.PI * 2 * i) / 14, spd: 80 + Math.random() * 60 });
  }

  await tweens.to(0.72, (t) => {
    const e = easeOutCubic(t);
    waves.clear();
    for (let w = 0; w < 5; w++) {
      const local = Math.max(0, Math.min(1, e * 1.35 - w * 0.16));
      if (local <= 0) continue;
      const r = 24 + local * 150;
      waves.circle(origin.x, origin.y, r).stroke({
        color: w % 2 ? 0xffe0b0 : 0xd08a45,
        width: 5 * (1 - local) + 1,
        alpha: (1 - local) * 0.8,
      });
    }
    mouth.scale.set(1 + Math.sin(t * 22) * 0.12);
    mouth.alpha = 0.75 * (1 - t * 0.45);

    for (const f of fangs) {
      f.g.x = origin.x + Math.cos(f.a + t) * f.spd * t;
      f.g.y = origin.y + Math.sin(f.a + t) * f.spd * t - 10 * t;
      f.g.alpha = 1 - t;
      f.g.rotation = f.a + t * 2;
      f.g.scale.set(0.7 + t * 0.7);
    }

    for (let i = 0; i < targets.length; i++) {
      const p = targets[i]!;
      const local = Math.max(0, Math.min(1, e * 1.2 - i * 0.04));
      if (local <= 0) continue;
      waves.circle(p.x, p.y, 18 + local * 16).stroke({
        color: 0xc9a06a,
        width: 2,
        alpha: (1 - local) * 0.55,
      });
    }
  });

  mouth.destroy();
  waves.destroy();
  for (const f of fangs) f.g.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
