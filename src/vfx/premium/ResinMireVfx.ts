import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

/** Премиум: выливание смолы на клетку. */
export async function playResinMireVfx(
  layer: Container,
  tweens: TweenManager,
  x: number,
  y: number,
  cellSize = 124,
  screenShake?: (amp: number, dur: number) => void,
): Promise<void> {
  const root = new Container();
  root.eventMode = "none";
  layer.addChild(root);

  const glow = new Container();
  glow.blendMode = "add";
  glow.filters = [new BlurFilter({ strength: 1.8, quality: 2 })];
  root.addChild(glow);
  const crisp = new Container();
  root.addChild(crisp);

  const pour = new Sprite(TEX.resinGlow());
  pour.anchor.set(0.5);
  pour.position.set(x, y - cellSize * 0.55);
  glow.addChild(pour);

  const puddle = new Graphics();
  crisp.addChild(puddle);
  const bubbles: { g: Graphics; ox: number; oy: number; ph: number }[] = [];
  for (let i = 0; i < 8; i++) {
    const g = new Graphics();
    crisp.addChild(g);
    bubbles.push({
      g,
      ox: (Math.random() - 0.5) * cellSize * 0.45,
      oy: (Math.random() - 0.5) * cellSize * 0.3,
      ph: Math.random() * Math.PI * 2,
    });
  }

  await tweens.to(0.75, (t) => {
    const e = easeOutCubic(t);
    pour.y = y - cellSize * 0.55 + e * cellSize * 0.5;
    pour.scale.set(0.35 + e * 0.55, 0.55 + e * 0.35);
    pour.alpha = 0.9 - e * 0.55;

    const rx = cellSize * (0.2 + e * 0.28);
    const ry = cellSize * (0.12 + e * 0.18);
    puddle.clear();
    puddle.ellipse(x, y + 8, rx, ry).fill({ color: 0x3a1e08, alpha: 0.55 + e * 0.25 });
    puddle.ellipse(x, y + 8, rx * 0.85, ry * 0.8).stroke({ color: 0x8a5520, width: 2, alpha: 0.7 });
    puddle.ellipse(x - rx * 0.2, y + 4, rx * 0.35, ry * 0.3).fill({ color: 0x6a3a12, alpha: 0.35 });

    for (const b of bubbles) {
      const pulse = 0.5 + Math.sin(t * 10 + b.ph) * 0.5;
      const br = 2 + pulse * 4 * e;
      b.g.clear();
      b.g.circle(x + b.ox, y + 6 + b.oy, br).fill({ color: 0xa86828, alpha: 0.35 * e * pulse });
      b.g.circle(x + b.ox, y + 6 + b.oy, br * 0.45).fill({ color: 0xd4a060, alpha: 0.25 * e });
    }
  });

  screenShake?.(4, 0.1);

  await tweens.to(0.25, (t) => {
    pour.alpha = (1 - t) * 0.35;
  });

  pour.destroy();
  puddle.destroy();
  for (const b of bubbles) b.g.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
