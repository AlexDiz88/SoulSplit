import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type Pt = { x: number; y: number };

/** Премиум: коллапс пространства - сжатие поля к герою. */
export async function playSpaceCollapseVfx(
  layer: Container,
  tweens: TweenManager,
  origin: Pt,
  targets: Pt[],
  screenShake?: (amp: number, dur: number) => void,
): Promise<void> {
  const root = new Container();
  root.eventMode = "none";
  layer.addChild(root);
  const glow = new Container();
  glow.blendMode = "add";
  glow.filters = [new BlurFilter({ strength: 2.5, quality: 2 })];
  root.addChild(glow);
  const crisp = new Container();
  root.addChild(crisp);

  const core = new Sprite(TEX.arcaneGlow());
  core.anchor.set(0.5);
  core.position.set(origin.x, origin.y);
  glow.addChild(core);
  screenShake?.(10, 0.18);

  const rings = new Graphics();
  crisp.addChild(rings);
  const pulls: { s: Sprite; from: Pt }[] = [];
  for (const t of targets) {
    const s = new Sprite(TEX.arcaneCore());
    s.anchor.set(0.5);
    s.blendMode = "add";
    s.position.set(t.x, t.y);
    s.scale.set(0.25);
    glow.addChild(s);
    pulls.push({ s, from: t });
  }

  await tweens.to(0.85, (t) => {
    const e = easeOutCubic(t);
    core.scale.set(1.4 - e * 0.9);
    core.alpha = 0.8 * (1 - e * 0.5);
    rings.clear();
    for (let w = 0; w < 5; w++) {
      const local = Math.max(0, Math.min(1, e * 1.2 - w * 0.12));
      const r = 160 * (1 - local) + 20;
      rings.circle(origin.x, origin.y, r).stroke({
        color: w % 2 ? 0xe8c0ff : 0xc45ad4,
        width: 4 * local + 1,
        alpha: local * 0.7,
      });
    }
    for (const p of pulls) {
      p.s.x = p.from.x + (origin.x - p.from.x) * e * 0.35;
      p.s.y = p.from.y + (origin.y - p.from.y) * e * 0.35;
      p.s.alpha = (1 - e) * 0.9;
      p.s.scale.set(0.25 + e * 0.2);
      rings.circle(p.from.x, p.from.y, 10 + e * 18).stroke({
        color: 0xd8a0f0,
        width: 2,
        alpha: (1 - e) * 0.55,
      });
    }
  });

  core.destroy();
  rings.destroy();
  for (const p of pulls) p.s.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
