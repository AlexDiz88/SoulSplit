import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

const COL = 0xe0a0c4;

/** Премиум: щит рассудка вокруг героя. */
export async function playMindWardVfx(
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
  glow.filters = [new BlurFilter({ strength: 2.3, quality: 2 })];
  root.addChild(glow);
  const crisp = new Container();
  root.addChild(crisp);

  const aura = new Sprite(TEX.mindGlow());
  aura.anchor.set(0.5);
  aura.position.set(x, y);
  glow.addChild(aura);
  const ring = new Graphics();
  crisp.addChild(ring);
  const motes: Sprite[] = [];
  for (let i = 0; i < 8; i++) {
    const s = new Sprite(TEX.mindCore());
    s.anchor.set(0.5);
    s.blendMode = "add";
    glow.addChild(s);
    motes.push(s);
  }

  await tweens.to(0.55, (t) => {
    const e = easeOutCubic(t);
    aura.scale.set((radius / 64) * (0.7 + e * 0.55));
    aura.alpha = 0.35 + Math.sin(t * 12) * 0.12;
    ring.clear();
    ring.circle(x, y, radius * (0.55 + e * 0.45)).stroke({
      color: COL,
      width: 2.6,
      alpha: 0.85 - e * 0.25,
    });
    ring.circle(x, y, radius * (0.35 + e * 0.25)).stroke({
      color: 0xffd0e8,
      width: 1.5,
      alpha: 0.7 - e * 0.3,
    });
    for (let i = 0; i < motes.length; i++) {
      const a = (Math.PI * 2 * i) / motes.length + t * 2;
      const r = radius * (0.5 + e * 0.35);
      motes[i]!.position.set(x + Math.cos(a) * r, y + Math.sin(a) * r);
      motes[i]!.scale.set(0.12);
      motes[i]!.alpha = 0.55 + (1 - e) * 0.35;
    }
  });

  await tweens.to(0.28, (t) => {
    const e = easeOutCubic(t);
    aura.alpha = (1 - e) * 0.4;
    ring.alpha = 1 - e;
    for (const m of motes) m.alpha = (1 - e) * 0.7;
  });

  aura.destroy();
  ring.destroy();
  for (const m of motes) m.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
