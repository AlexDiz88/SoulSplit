import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

/** Премиум: завеса ложных контуров вокруг героя. */
export async function playDeceitVeilVfx(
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
  glow.filters = [new BlurFilter({ strength: 2.4, quality: 2 })];
  root.addChild(glow);
  const crisp = new Container();
  root.addChild(crisp);

  const veil = new Sprite(TEX.illusionGlow());
  veil.anchor.set(0.5);
  veil.position.set(x, y);
  glow.addChild(veil);
  const swirls = new Graphics();
  crisp.addChild(swirls);
  const ghosts: Sprite[] = [];
  for (let i = 0; i < 8; i++) {
    const s = new Sprite(TEX.illusionCore());
    s.anchor.set(0.5);
    s.alpha = 0.4;
    glow.addChild(s);
    ghosts.push(s);
  }

  await tweens.to(0.7, (t) => {
    const e = easeOutCubic(t);
    veil.scale.set(0.45 + e * 0.95);
    veil.alpha = 0.5 * (1 - t * 0.25);
    swirls.clear();
    const r = radius * (0.55 + e * 0.65);
    for (let w = 0; w < 3; w++) {
      swirls.circle(x, y, r * (0.7 + w * 0.15)).stroke({
        color: w % 2 ? 0xd8f0ff : 0x8eb8d4,
        width: 2.2,
        alpha: 0.55 - w * 0.1,
      });
    }
    for (let i = 0; i < ghosts.length; i++) {
      const a = (Math.PI * 2 * i) / ghosts.length + t * 2.5;
      const rr = r * (0.75 + Math.sin(t * 10 + i) * 0.1);
      const g = ghosts[i]!;
      g.position.set(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
      g.scale.set(0.12 + Math.sin(t * 8 + i) * 0.04);
      g.alpha = 0.35 + e * 0.4;
    }
  });

  await tweens.to(0.3, (t) => {
    const a = 1 - t;
    veil.alpha *= a;
    swirls.alpha = a;
    for (const g of ghosts) g.alpha *= a;
  });

  veil.destroy();
  swirls.destroy();
  for (const g of ghosts) g.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
