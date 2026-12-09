import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

const COL = 0xf0e2b0;

/** Премиум: клятва мученика - сияющий обет на герое. */
export async function playMartyrOathVfx(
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

  const ring = new Graphics();
  crisp.addChild(ring);
  const orbs: Sprite[] = [];
  for (let i = 0; i < 8; i++) {
    const s = new Sprite(TEX.lightCore());
    s.anchor.set(0.5);
    s.tint = COL;
    s.blendMode = "add";
    glow.addChild(s);
    orbs.push(s);
  }

  await tweens.to(0.7, (t) => {
    const e = easeOutCubic(t);
    core.scale.set(0.4 + e * 0.75);
    core.alpha = 0.5 + Math.sin(t * 12) * 0.2;
    ring.clear();
    ring.circle(x, y, radius * (0.35 + e * 0.55)).stroke({
      color: COL,
      width: 2.4,
      alpha: 0.85 * (1 - e * 0.35),
    });
    ring.circle(x, y, radius * (0.2 + e * 0.35)).stroke({
      color: 0xffffff,
      width: 1.5,
      alpha: 0.7 * (1 - e * 0.4),
    });
    for (let i = 0; i < orbs.length; i++) {
      const a = (Math.PI * 2 * i) / orbs.length + t * 2.4;
      const r = radius * (0.45 + e * 0.2);
      orbs[i]!.position.set(x + Math.cos(a) * r, y + Math.sin(a) * r);
      orbs[i]!.scale.set(0.14 + e * 0.1);
      orbs[i]!.alpha = 0.55 + e * 0.35;
    }
  });

  await tweens.to(0.35, (t) => {
    const e = easeOutCubic(t);
    core.alpha = (1 - e) * 0.65;
    ring.alpha = 1 - e;
    for (const o of orbs) o.alpha = (1 - e) * 0.7;
  });

  core.destroy();
  ring.destroy();
  for (const o of orbs) o.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
