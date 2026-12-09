import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type Pt = { x: number; y: number };

const NECRO = 0x8aaa78;
const NECRO_HOT = 0xc8e0b0;

/** Премиум: появление костяного слуги в слоте. */
export async function playBoneServantVfx(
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

  const portal = new Sprite(TEX.necroGlow());
  portal.anchor.set(0.5);
  portal.position.set(to.x, to.y);
  glow.addChild(portal);

  const spirit = new Sprite(TEX.necroCore());
  spirit.anchor.set(0.5);
  spirit.position.set(from.x, from.y);
  spirit.scale.set(0.2);
  glow.addChild(spirit);

  const ribs = new Graphics();
  crisp.addChild(ribs);
  screenShake?.(6, 0.12);

  await tweens.to(0.72, (t) => {
    const e = easeOutCubic(t);
    spirit.x = from.x + (to.x - from.x) * e;
    spirit.y = from.y + (to.y - from.y) * e;
    spirit.scale.set(0.25 + e * 0.55);
    spirit.alpha = 0.4 + e * 0.55;
    portal.scale.set(0.4 + e * 0.9);
    portal.alpha = 0.7 * (1 - e * 0.35);
    ribs.clear();
    ribs.circle(to.x, to.y, 12 + e * 36).stroke({
      color: NECRO,
      width: 3 * (1 - e) + 1,
      alpha: 1 - e,
    });
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI * 2 * i) / 6 + t * 2;
      ribs
        .moveTo(to.x + Math.cos(a) * 8, to.y + Math.sin(a) * 8)
        .lineTo(to.x + Math.cos(a) * (18 + e * 22), to.y + Math.sin(a) * (18 + e * 22))
        .stroke({ color: NECRO_HOT, width: 2, alpha: (1 - e) * 0.8 });
    }
  });

  portal.destroy();
  spirit.destroy();
  ribs.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
