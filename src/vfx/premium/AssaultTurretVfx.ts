import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type Pt = { x: number; y: number };

const STEEL = 0xa8b0bc;
const MUZZLE = 0xffe0a0;

/** Установка турели на клетку. */
export async function playAssaultTurretPlaceVfx(
  layer: Container,
  tweens: TweenManager,
  at: Pt,
  cellSize = 124,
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

  const pad = new Sprite(TEX.steelGlow());
  pad.anchor.set(0.5);
  pad.position.set(at.x, at.y);
  glow.addChild(pad);
  const frame = new Graphics();
  crisp.addChild(frame);

  await tweens.to(0.42, (t) => {
    const e = easeOutCubic(t);
    pad.scale.set(0.2 + e * 0.7);
    pad.alpha = 0.35 + e * 0.45;
    const s = cellSize * (0.25 + e * 0.35);
    frame.clear();
    frame.roundRect(at.x - s / 2, at.y - s / 2, s, s, 6).stroke({
      color: STEEL,
      width: 2.5,
      alpha: 0.4 + e * 0.5,
    });
    frame.circle(at.x, at.y, s * 0.22).fill({ color: STEEL, alpha: 0.25 + e * 0.35 });
    frame.moveTo(at.x - s * 0.2, at.y).lineTo(at.x + s * 0.28, at.y).stroke({
      color: MUZZLE,
      width: 3,
      alpha: e,
    });
  });

  await tweens.to(0.18, (t) => {
    pad.alpha = 0.8 * (1 - t);
    frame.alpha = 1 - t;
  });
  root.destroy({ children: true });
}

/** Выстрел турели по цели. */
export async function playAssaultTurretShotVfx(
  layer: Container,
  tweens: TweenManager,
  from: Pt,
  to: Pt,
  onImpact?: () => void,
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

  const muzzle = new Sprite(TEX.steelGlow());
  muzzle.anchor.set(0.5);
  muzzle.position.set(from.x, from.y);
  muzzle.scale.set(0.25);
  glow.addChild(muzzle);
  const bolt = new Sprite(TEX.steelCore());
  bolt.anchor.set(0.5);
  glow.addChild(bolt);
  const line = new Graphics();
  crisp.addChild(line);

  let hit = false;
  await tweens.to(0.22, (t) => {
    const e = easeOutCubic(t);
    bolt.position.set(from.x + (to.x - from.x) * e, from.y + (to.y - from.y) * e);
    bolt.scale.set(0.18);
    muzzle.alpha = 0.7 * (1 - e);
    line.clear();
    line
      .moveTo(from.x, from.y)
      .lineTo(bolt.x, bolt.y)
      .stroke({ color: MUZZLE, width: 2, alpha: 0.55 * (1 - e) });
    if (!hit && e >= 0.9) {
      hit = true;
      screenShake?.(5, 0.08);
      onImpact?.();
    }
  });

  const spark = new Sprite(TEX.steelGlow());
  spark.anchor.set(0.5);
  spark.position.set(to.x, to.y);
  glow.addChild(spark);
  await tweens.to(0.18, (t) => {
    spark.scale.set(0.2 + t * 0.5);
    spark.alpha = 0.8 * (1 - t);
  });
  root.destroy({ children: true });
}
