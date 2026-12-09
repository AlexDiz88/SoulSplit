import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";
import { heaterShieldOutline, traceHeaterShield } from "./IceShieldVfx";

const COL = 0xf0e2b0;

/** Премиум: барьер рассвета - щит света. */
export async function playDawnBarrierVfx(
  layer: Container,
  tweens: TweenManager,
  x: number,
  y: number,
  radius = 70,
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

  const core = new Sprite(TEX.lightGlow());
  core.anchor.set(0.5);
  core.tint = COL;
  core.position.set(x, y);
  glow.addChild(core);

  const rim = new Graphics();
  crisp.addChild(rim);
  const sparks: Sprite[] = [];
  for (let i = 0; i < 8; i++) {
    const s = new Sprite(TEX.lightCore());
    s.anchor.set(0.5);
    s.tint = COL;
    s.blendMode = "add";
    glow.addChild(s);
    sparks.push(s);
  }

  const w = radius * 0.85;
  const h = radius * 0.95;

  await tweens.to(0.55, (t) => {
    const e = easeOutCubic(t);
    core.scale.set(0.35 + e * 0.7);
    core.alpha = 0.45 + e * 0.4;
    rim.clear();
    traceHeaterShield(rim, x, y, w * e, h * e)
      .stroke({ color: COL, width: 2.4, alpha: 0.9 })
      .fill({ color: 0xfff8e0, alpha: 0.08 * e });
    rim.circle(x, y - h * 0.1, radius * 0.2 * e).stroke({
      color: 0xffffff,
      width: 1.4,
      alpha: 0.7 * e,
    });
    const pts = heaterShieldOutline(x, y, w * e, h * e);
    for (let i = 0; i < sparks.length; i++) {
      const p = pts[Math.floor((i / sparks.length) * pts.length)]!;
      const s = sparks[i]!;
      s.position.set(p.x, p.y);
      s.scale.set(0.12 + e * 0.12);
      s.alpha = 0.5 + e * 0.4;
    }
  });

  await tweens.to(0.45, (t) => {
    const e = easeOutCubic(t);
    core.alpha = (1 - e) * 0.7;
    rim.alpha = 1 - e;
    for (const s of sparks) s.alpha = (1 - e) * 0.7;
  });

  core.destroy();
  rim.destroy();
  for (const s of sparks) s.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
