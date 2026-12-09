import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

const COL = 0xc9b896;

/** Премиум: зеркало стали - зеркальный контур вокруг героя. */
export async function playSteelMirrorVfx(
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
  glow.filters = [new BlurFilter({ strength: 2.1, quality: 2 })];
  root.addChild(glow);
  const crisp = new Container();
  root.addChild(crisp);

  const aura = new Sprite(TEX.metalGlow());
  aura.anchor.set(0.5);
  aura.tint = COL;
  aura.position.set(x, y);
  glow.addChild(aura);

  const mirror = new Graphics();
  crisp.addChild(mirror);
  screenShake?.(4, 0.09);

  await tweens.to(0.55, (t) => {
    const e = easeOutCubic(t);
    aura.scale.set(0.3 + e * 0.9);
    aura.alpha = 0.5 * (1 - t * 0.2);
    mirror.clear();
    const r = radius * (0.45 + e * 0.55);
    mirror.circle(x, y, r).stroke({ color: 0xe8e4d8, width: 3, alpha: 0.85 });
    mirror.circle(x, y, r * 0.7).stroke({ color: COL, width: 2, alpha: 0.7 });
    for (let i = 0; i < 8; i++) {
      const a = (Math.PI * 2 * i) / 8 + t * 0.5;
      const px = x + Math.cos(a) * r * 0.85;
      const py = y + Math.sin(a) * r * 0.85;
      mirror
        .moveTo(px - 4, py)
        .lineTo(px + 4, py)
        .moveTo(px, py - 4)
        .lineTo(px, py + 4)
        .stroke({ color: 0xffffff, width: 1.5, alpha: 0.75 * e });
    }
  });

  await tweens.to(0.25, (t) => {
    const a = 1 - t;
    aura.alpha = a * 0.3;
    mirror.alpha = a;
  });

  aura.destroy();
  mirror.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}

/** Вспышка при срабатывании зеркала. */
export async function playSteelMirrorProcVfx(
  layer: Container,
  tweens: TweenManager,
  x: number,
  y: number,
  to?: { x: number; y: number },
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

  const flash = new Sprite(TEX.metalGlow());
  flash.anchor.set(0.5);
  flash.tint = COL;
  flash.position.set(x, y);
  glow.addChild(flash);

  const beam = new Graphics();
  crisp.addChild(beam);

  await tweens.to(0.4, (t) => {
    const e = easeOutCubic(t);
    flash.scale.set(0.4 + e * 1.1);
    flash.alpha = (1 - e) * 0.9;
    beam.clear();
    beam.circle(x, y, 12 + e * 30).stroke({ color: 0xffe6a0, width: 2.5 * (1 - e), alpha: 1 - e });
    if (to) {
      beam.moveTo(x, y).lineTo(to.x, to.y).stroke({
        color: COL,
        width: 3 * (1 - e) + 1,
        alpha: (1 - e) * 0.85,
      });
      beam.circle(to.x, to.y, 8 + e * 18).stroke({
        color: 0xffe6a0,
        width: 2,
        alpha: 1 - e,
      });
    }
  });

  flash.destroy();
  beam.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
