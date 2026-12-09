import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type Pt = { x: number; y: number };

/** Премиум: пространственный сдвиг цели. */
export async function playSpatialShiftVfx(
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
  glow.filters = [new BlurFilter({ strength: 2.3, quality: 2 })];
  root.addChild(glow);
  const crisp = new Container();
  root.addChild(crisp);

  const gate = new Sprite(TEX.arcaneGlow());
  gate.anchor.set(0.5);
  gate.position.set(to.x, to.y);
  glow.addChild(gate);

  await tweens.to(0.18, (t) => {
    gate.scale.set(0.4 + t * 0.9);
    gate.alpha = 0.5 + t * 0.45;
  });

  onHit?.();
  screenShake?.(7, 0.12);

  const rip = new Graphics();
  crisp.addChild(rip);
  const motes: { s: Sprite; a: number }[] = [];
  for (let i = 0; i < 12; i++) {
    const s = new Sprite(TEX.arcaneCore());
    s.anchor.set(0.5);
    s.blendMode = "add";
    glow.addChild(s);
    motes.push({ s, a: (Math.PI * 2 * i) / 12 });
  }

  await tweens.to(0.65, (t) => {
    const e = easeOutCubic(t);
    gate.alpha = (1 - e) * 0.7;
    gate.scale.set(1.2 + e);
    rip.clear();
    rip.moveTo(from.x, from.y).lineTo(to.x, to.y).stroke({
      color: 0xe8c0ff,
      width: 3 * (1 - e) + 1,
      alpha: (1 - e) * 0.7,
    });
    rip.circle(to.x, to.y, 12 + e * 28).stroke({ color: 0xc45ad4, width: 3, alpha: 1 - e });
    rip.circle(to.x, to.y, 6 + e * 14).fill({ color: 0xf4e8ff, alpha: (1 - e) * 0.45 });
    for (const m of motes) {
      m.s.x = to.x + Math.cos(m.a + t * 3) * (16 + e * 30);
      m.s.y = to.y + Math.sin(m.a + t * 3) * (16 + e * 30);
      m.s.alpha = (1 - e) * 0.9;
      m.s.scale.set(0.14);
    }
  });

  gate.destroy();
  rip.destroy();
  for (const m of motes) m.s.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
