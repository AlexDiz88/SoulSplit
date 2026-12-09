import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

const DARK = 0x8a74b0;
const EDGE = 0xd4c4f0;

/** Премиум: бестелесность - полупрозрачная оболочка. */
export async function playIncorporealVfx(
  layer: Container,
  tweens: TweenManager,
  x: number,
  y: number,
  radius = 48,
): Promise<void> {
  const root = new Container();
  root.eventMode = "none";
  layer.addChild(root);
  const glow = new Container();
  glow.blendMode = "add";
  glow.filters = [new BlurFilter({ strength: 2.1, quality: 2 })];
  root.addChild(glow);
  const crisp = new Container();
  root.addChild(crisp);

  const aura = new Sprite(TEX.darkGlow());
  aura.anchor.set(0.5);
  aura.tint = DARK;
  aura.position.set(x, y);
  glow.addChild(aura);
  const shell = new Graphics();
  crisp.addChild(shell);
  const wisps: Sprite[] = [];
  for (let i = 0; i < 10; i++) {
    const s = new Sprite(TEX.darkCore());
    s.anchor.set(0.5);
    s.tint = EDGE;
    glow.addChild(s);
    wisps.push(s);
  }

  await tweens.to(0.55, (t) => {
    const e = easeOutCubic(t);
    aura.scale.set(0.35 + e * 0.95);
    aura.alpha = 0.55 * (1 - t * 0.3);
    shell.clear();
    const r = radius * (0.5 + e * 0.55);
    shell.circle(x, y, r).stroke({ color: EDGE, width: 2.8, alpha: 0.7 });
    shell.circle(x, y, r * 0.72).stroke({ color: DARK, width: 1.6, alpha: 0.5 });
    for (let i = 0; i < wisps.length; i++) {
      const a = (Math.PI * 2 * i) / wisps.length + t * 3;
      const rr = r * (0.7 + Math.sin(t * 8 + i) * 0.1);
      wisps[i]!.position.set(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
      wisps[i]!.scale.set(0.12 + e * 0.06);
      wisps[i]!.alpha = 0.65 * e;
    }
  });

  await tweens.to(0.3, (t) => {
    const a = 1 - t;
    aura.alpha = a * 0.3;
    shell.alpha = a;
    for (const s of wisps) s.alpha = a * 0.4;
  });

  aura.destroy();
  shell.destroy();
  for (const s of wisps) s.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
