import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type Pt = { x: number; y: number };

/** Премиум: появление духа волка в слоте. */
export async function playWolfSpiritVfx(
  layer: Container,
  tweens: TweenManager,
  from: Pt,
  to: Pt,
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

  const portal = new Sprite(TEX.goldGlow());
  portal.anchor.set(0.5);
  portal.tint = 0xd08a45;
  portal.position.set(to.x, to.y);
  glow.addChild(portal);

  const spirit = new Sprite(TEX.goldGlow());
  spirit.anchor.set(0.5);
  spirit.tint = 0xe8d0a8;
  spirit.position.set(from.x, from.y);
  spirit.scale.set(0.2);
  glow.addChild(spirit);

  const howl = new Graphics();
  crisp.addChild(howl);
  screenShake?.(6, 0.12);

  await tweens.to(0.7, (t) => {
    const e = easeOutCubic(t);
    spirit.x = from.x + (to.x - from.x) * e;
    spirit.y = from.y + (to.y - from.y) * e;
    spirit.scale.set(0.25 + e * 0.55);
    spirit.alpha = 0.4 + e * 0.55;
    portal.scale.set(0.4 + e * 0.9);
    portal.alpha = 0.7 * (1 - e * 0.35);
    howl.clear();
    howl.circle(to.x, to.y, 12 + e * 36).stroke({
      color: 0xd08a45,
      width: 3 * (1 - e) + 1,
      alpha: 1 - e,
    });
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI * 2 * i) / 6 + t * 2;
      howl
        .moveTo(to.x + Math.cos(a) * 8, to.y + Math.sin(a) * 8)
        .lineTo(to.x + Math.cos(a) * (18 + e * 22), to.y + Math.sin(a) * (18 + e * 22))
        .stroke({ color: 0xffe0b0, width: 2, alpha: (1 - e) * 0.8 });
    }
  });

  portal.destroy();
  spirit.destroy();
  howl.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
