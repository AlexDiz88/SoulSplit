import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

/** Премиум "Укус зверя": пасть → укус → метка добычи. */
export async function playBeastBiteVfx(
  layer: Container,
  tweens: TweenManager,
  x: number,
  y: number,
  onHit?: () => void,
  screenShake?: (amp: number, dur: number) => void,
): Promise<void> {
  const root = new Container();
  root.eventMode = "none";
  layer.addChild(root);

  const glow = new Container();
  glow.blendMode = "add";
  glow.filters = [new BlurFilter({ strength: 1.6, quality: 2 })];
  root.addChild(glow);
  const crisp = new Container();
  root.addChild(crisp);

  const charge = new Sprite(TEX.goldGlow());
  charge.anchor.set(0.5);
  charge.tint = 0xd08a45;
  charge.position.set(x, y);
  glow.addChild(charge);

  await tweens.to(0.14, (t) => {
    charge.scale.set(0.25 + t * 0.45);
    charge.alpha = 0.45 + t * 0.4;
  });

  const jaws = new Graphics();
  crisp.addChild(jaws);
  const blood = new Sprite(TEX.bloodGlow());
  blood.anchor.set(0.5);
  blood.position.set(x, y);
  blood.alpha = 0;
  glow.addChild(blood);

  let hitDone = false;
  await tweens.to(0.38, (t) => {
    const e = easeOutCubic(t);
    jaws.clear();
    const open = 22 * (1 - e * 0.85);
    const fang = 10 + e * 8;
    jaws
      .moveTo(x - 18, y - open)
      .lineTo(x - fang, y - 2)
      .lineTo(x, y - open * 0.35)
      .lineTo(x + fang, y - 2)
      .lineTo(x + 18, y - open)
      .stroke({ color: 0xf0d0a0, width: 3.2, alpha: 0.95 });
    jaws
      .moveTo(x - 16, y + open)
      .lineTo(x - fang * 0.9, y + 3)
      .lineTo(x, y + open * 0.4)
      .lineTo(x + fang * 0.9, y + 3)
      .lineTo(x + 16, y + open)
      .stroke({ color: 0xd08a45, width: 2.8, alpha: 0.9 });
    jaws
      .circle(x - fang * 0.55, y - 1, 2.2)
      .circle(x + fang * 0.55, y - 1, 2.2)
      .fill({ color: 0xfff6e8, alpha: 0.95 });
    charge.alpha = (1 - t) * 0.5;
    blood.scale.set(0.2 + e * 0.55);
    blood.alpha = e * 0.75;

    if (!hitDone && t > 0.22) {
      hitDone = true;
      onHit?.();
      screenShake?.(7, 0.1);
    }
  });

  const mark = new Graphics();
  crisp.addChild(mark);
  await tweens.to(0.45, (t) => {
    const a = 1 - t;
    mark.clear();
    mark.circle(x, y - 8, 10 + t * 8).stroke({ color: 0xd08a45, width: 2.5, alpha: a * 0.85 });
    mark
      .moveTo(x - 8, y - 14)
      .lineTo(x, y - 4)
      .lineTo(x + 8, y - 14)
      .stroke({ color: 0xffc078, width: 2, alpha: a });
    blood.alpha = a * 0.5;
    jaws.alpha = a;
  });

  charge.destroy();
  blood.destroy();
  jaws.destroy();
  mark.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
