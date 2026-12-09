import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

/** Премиум: манащит - фиолетовая оболочка + руны маны. */
export async function playManaWardVfx(
  layer: Container,
  tweens: TweenManager,
  x: number,
  y: number,
  radius = 70,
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

  const core = new Sprite(TEX.arcaneGlow());
  core.anchor.set(0.5);
  core.position.set(x, y);
  glow.addChild(core);
  await tweens.to(0.25, (t) => {
    core.scale.set(0.35 + t * 0.7);
    core.alpha = 0.45 + t * 0.5;
  });
  screenShake?.(3, 0.08);

  const shell = new Graphics();
  crisp.addChild(shell);
  const runes: { g: Graphics; a: number }[] = [];
  for (let i = 0; i < 10; i++) {
    const g = new Graphics();
    g.moveTo(0, -5)
      .lineTo(3, 0)
      .lineTo(0, 5)
      .lineTo(-3, 0)
      .closePath()
      .fill({ color: 0xf0e0ff, alpha: 0.9 });
    crisp.addChild(g);
    runes.push({ g, a: (Math.PI * 2 * i) / 10 });
  }

  await tweens.to(0.85, (t) => {
    const e = easeOutCubic(t);
    core.alpha = 0.75 * (1 - e * 0.45);
    core.scale.set(0.9 + Math.sin(t * 14) * 0.08);
    const R = radius * (0.4 + e * 0.7);
    shell.clear();
    shell.circle(x, y, R).fill({ color: 0xc45ad4, alpha: 0.12 + (1 - e) * 0.18 });
    shell.circle(x, y, R).stroke({ color: 0xe8c0ff, width: 3.2 * (1 - e * 0.4) + 1, alpha: 0.9 });
    shell.circle(x, y, R * 0.72).stroke({ color: 0xa060c8, width: 1.4, alpha: 0.5 });
    for (const r of runes) {
      const ang = r.a + t * 1.8;
      r.g.x = x + Math.cos(ang) * R * 0.9;
      r.g.y = y + Math.sin(ang) * R * 0.9;
      r.g.alpha = (1 - e * 0.55) * 0.95;
      r.g.rotation = ang;
      r.g.scale.set(0.7 + e * 0.5);
    }
  });

  core.destroy();
  shell.destroy();
  for (const r of runes) r.g.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
