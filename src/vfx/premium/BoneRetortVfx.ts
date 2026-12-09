import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

const NECRO = 0x8aaa78;
const BONE = 0xd8d0c0;

/** Премиум: костяной отпор на герое. */
export async function playBoneRetortVfx(
  layer: Container,
  tweens: TweenManager,
  x: number,
  y: number,
  radius = 48,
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

  const aura = new Sprite(TEX.necroGlow());
  aura.anchor.set(0.5);
  aura.position.set(x, y);
  glow.addChild(aura);
  const ribs = new Graphics();
  crisp.addChild(ribs);
  screenShake?.(4, 0.09);

  await tweens.to(0.65, (t) => {
    const e = easeOutCubic(t);
    aura.scale.set(0.35 + e * 0.7);
    aura.alpha = 0.55 * (1 - e * 0.35);
    ribs.clear();
    const R = radius * (0.55 + e * 0.45);
    ribs.circle(x, y, R).stroke({ color: BONE, width: 2.5, alpha: 0.85 - e * 0.35 });
    ribs.circle(x, y, R * 0.7).stroke({ color: NECRO, width: 1.8, alpha: 0.7 - e * 0.3 });
    for (let i = 0; i < 8; i++) {
      const a = (Math.PI * 2 * i) / 8 + t * 0.8;
      ribs
        .moveTo(x + Math.cos(a) * R * 0.35, y + Math.sin(a) * R * 0.35)
        .lineTo(x + Math.cos(a) * R, y + Math.sin(a) * R)
        .stroke({ color: BONE, width: 2, alpha: (1 - e) * 0.85 });
    }
  });

  aura.destroy();
  ribs.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}

/** Вспышка ответного укуса костей. */
export async function playBoneRetortThornsVfx(
  layer: Container,
  tweens: TweenManager,
  x: number,
  y: number,
): Promise<void> {
  const root = new Container();
  root.eventMode = "none";
  layer.addChild(root);
  const glow = new Container();
  glow.blendMode = "add";
  glow.filters = [new BlurFilter({ strength: 2, quality: 2 })];
  root.addChild(glow);
  const crisp = new Container();
  root.addChild(crisp);

  const spike = new Sprite(TEX.necroCore());
  spike.anchor.set(0.5);
  spike.position.set(x, y);
  glow.addChild(spike);
  const ring = new Graphics();
  crisp.addChild(ring);

  await tweens.to(0.32, (t) => {
    spike.scale.set(0.25 + t * 0.45);
    spike.alpha = 1 - t;
    ring.clear();
    ring.circle(x, y, 8 + t * 20).stroke({
      color: NECRO,
      width: 2.5 * (1 - t) + 1,
      alpha: 1 - t,
    });
  });

  spike.destroy();
  ring.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
