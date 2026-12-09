import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { TEX } from "../textures";

const STEEL = 0xa8b0bc;
const BRASS = 0xe0c070;

/** Премиум: досылка затвора - сброс защёлок. */
export async function playChamberFeedVfx(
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
  glow.filters = [new BlurFilter({ strength: 1.8, quality: 2 })];
  root.addChild(glow);
  const crisp = new Container();
  root.addChild(crisp);

  const core = new Sprite(TEX.steelGlow());
  core.anchor.set(0.5);
  core.position.set(x, y);
  glow.addChild(core);
  const bolts = new Graphics();
  crisp.addChild(bolts);

  await tweens.to(0.45, (t) => {
    core.scale.set((radius / 64) * (0.35 + t * 0.75));
    core.alpha = 0.45 + t * 0.4;
    bolts.clear();
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI * 2 * i) / 6 + t * 3;
      const r0 = radius * (0.35 + t * 0.2);
      const r1 = radius * (0.55 + t * 0.35);
      bolts
        .moveTo(x + Math.cos(a) * r0, y + Math.sin(a) * r0)
        .lineTo(x + Math.cos(a) * r1, y + Math.sin(a) * r1)
        .stroke({ color: i % 2 ? BRASS : STEEL, width: 2.5, alpha: 0.4 + t * 0.5 });
    }
    bolts.circle(x, y, radius * (0.25 + t * 0.15)).stroke({
      color: BRASS,
      width: 2,
      alpha: 0.5 + t * 0.4,
    });
  });

  await tweens.to(0.22, (t) => {
    core.alpha = 0.85 * (1 - t);
    bolts.alpha = 1 - t;
  });
  root.destroy({ children: true });
}
