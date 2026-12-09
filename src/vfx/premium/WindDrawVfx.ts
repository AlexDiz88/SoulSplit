import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type Pt = { x: number; y: number };

/** Премиум: притяжение ветром. */
export async function playWindDrawVfx(
  layer: Container,
  tweens: TweenManager,
  from: Pt,
  to: Pt,
  onHit?: () => void,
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

  const funnel = new Sprite(TEX.airGlow());
  funnel.anchor.set(0.5);
  funnel.position.set(to.x, to.y);
  glow.addChild(funnel);
  await tweens.to(0.18, (t) => {
    funnel.scale.set(0.4 + t * 0.8);
    funnel.alpha = 0.55 + t * 0.4;
  });

  onHit?.();
  screenShake?.(6, 0.11);

  const lines = new Graphics();
  crisp.addChild(lines);
  const motes: { s: Sprite; t0: number }[] = [];
  for (let i = 0; i < 14; i++) {
    const s = new Sprite(TEX.airCore());
    s.anchor.set(0.5);
    s.blendMode = "add";
    glow.addChild(s);
    motes.push({ s, t0: i / 14 });
  }

  await tweens.to(0.65, (t) => {
    const e = easeOutCubic(t);
    funnel.alpha = (1 - e) * 0.75;
    funnel.scale.set(1.1 + e * 0.6);
    lines.clear();
    lines.moveTo(from.x, from.y).lineTo(to.x, to.y).stroke({
      color: 0xd5e6f0,
      width: 3 * (1 - e) + 1,
      alpha: (1 - e) * 0.7,
    });
    lines.circle(to.x, to.y, 10 + e * 26).stroke({ color: 0xa8c8dc, width: 2.5, alpha: 1 - e });
    for (const m of motes) {
      const lt = Math.min(1, Math.max(0, (e - m.t0 * 0.25) / 0.75));
      m.s.x = to.x + (from.x - to.x) * lt;
      m.s.y = to.y + (from.y - to.y) * lt;
      m.s.alpha = (1 - e) * 0.9;
      m.s.scale.set(0.12);
    }
  });

  funnel.destroy();
  lines.destroy();
  for (const m of motes) m.s.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
