import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type Pt = { x: number; y: number };

const STEEL = 0xa8b0bc;
const SNAP = 0xffc070;

/** Установка капкана. */
export async function playSpringTrapPlaceVfx(
  layer: Container,
  tweens: TweenManager,
  at: Pt,
): Promise<void> {
  const root = new Container();
  root.eventMode = "none";
  layer.addChild(root);
  const glow = new Container();
  glow.blendMode = "add";
  glow.filters = [new BlurFilter({ strength: 1.5, quality: 2 })];
  root.addChild(glow);
  const crisp = new Container();
  root.addChild(crisp);

  const pad = new Sprite(TEX.steelGlow());
  pad.anchor.set(0.5);
  pad.position.set(at.x, at.y);
  glow.addChild(pad);
  const jaws = new Graphics();
  crisp.addChild(jaws);

  await tweens.to(0.36, (t) => {
    const e = easeOutCubic(t);
    pad.scale.set(0.15 + e * 0.45);
    pad.alpha = 0.35 + e * 0.4;
    jaws.clear();
    const open = 0.55 + (1 - e) * 0.55;
    jaws
      .arc(at.x, at.y, 22, Math.PI * (1 - open), Math.PI * open)
      .stroke({ color: STEEL, width: 3, alpha: 0.5 + e * 0.45 });
    jaws
      .arc(at.x, at.y, 22, Math.PI * (1 + open), Math.PI * (2 - open))
      .stroke({ color: STEEL, width: 3, alpha: 0.5 + e * 0.45 });
    jaws.circle(at.x, at.y, 5).fill({ color: STEEL, alpha: 0.55 });
  });

  await tweens.to(0.15, (t) => {
    pad.alpha *= 1 - t;
    jaws.alpha = 1 - t;
  });
  root.destroy({ children: true });
}

/** Срыв капкана по врагу. */
export async function playSpringTrapTriggerVfx(
  layer: Container,
  tweens: TweenManager,
  at: Pt,
  onImpact?: () => void,
  screenShake?: (amp: number, dur: number) => void,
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

  const flash = new Sprite(TEX.steelGlow());
  flash.anchor.set(0.5);
  flash.position.set(at.x, at.y);
  glow.addChild(flash);
  const jaws = new Graphics();
  crisp.addChild(jaws);

  screenShake?.(11, 0.18);
  onImpact?.();

  await tweens.to(0.4, (t) => {
    const e = easeOutCubic(t);
    flash.scale.set(0.3 + e * 0.85);
    flash.alpha = 0.9 * (1 - e);
    jaws.clear();
    const r = 10 + e * 36;
    for (let i = 0; i < 10; i++) {
      const a = (Math.PI * 2 * i) / 10;
      jaws
        .moveTo(at.x, at.y)
        .lineTo(at.x + Math.cos(a) * r, at.y + Math.sin(a) * r)
        .stroke({ color: i % 2 ? SNAP : STEEL, width: 2.5, alpha: (1 - e) * 0.9 });
    }
    jaws.circle(at.x, at.y, 8 + e * 18).stroke({
      color: SNAP,
      width: 3,
      alpha: (1 - e) * 0.75,
    });
  });

  root.destroy({ children: true });
}
