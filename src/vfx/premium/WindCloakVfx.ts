import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

/** Премиум: плащ ветра на герое. */
export async function playWindCloakVfx(
  layer: Container,
  tweens: TweenManager,
  x: number,
  y: number,
  radius = 70,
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

  const core = new Sprite(TEX.airGlow());
  core.anchor.set(0.5);
  core.position.set(x, y);
  glow.addChild(core);
  await tweens.to(0.22, (t) => {
    core.scale.set(0.35 + t * 0.8);
    core.alpha = 0.5 + t * 0.45;
  });
  screenShake?.(3, 0.08);

  const cloak = new Graphics();
  crisp.addChild(cloak);
  const ribbons: { s: Sprite; a: number; r: number }[] = [];
  for (let i = 0; i < 12; i++) {
    const s = new Sprite(TEX.airCore());
    s.anchor.set(0.5);
    s.blendMode = "add";
    glow.addChild(s);
    ribbons.push({ s, a: (Math.PI * 2 * i) / 12, r: radius * (0.65 + (i % 3) * 0.08) });
  }

  await tweens.to(0.8, (t) => {
    const e = easeOutCubic(t);
    core.alpha = 0.75 * (1 - e * 0.45);
    core.scale.set(0.95 + Math.sin(t * 16) * 0.1);
    const R = radius * (0.4 + e * 0.7);
    cloak.clear();
    cloak.circle(x, y, R).stroke({ color: 0xd5e6f0, width: 3 * (1 - e * 0.4) + 1, alpha: 0.85 });
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI * 2 * i) / 6 + t * 2;
      cloak
        .moveTo(x + Math.cos(a) * R * 0.4, y + Math.sin(a) * R * 0.4)
        .lineTo(x + Math.cos(a) * R, y + Math.sin(a) * R)
        .stroke({ color: 0xa8c8dc, width: 2, alpha: (1 - e) * 0.7 });
    }
    for (const r of ribbons) {
      const ang = r.a + t * 2.2;
      r.s.x = x + Math.cos(ang) * r.r * (0.6 + e * 0.55);
      r.s.y = y + Math.sin(ang) * r.r * (0.6 + e * 0.55);
      r.s.alpha = (1 - e * 0.6) * 0.9;
      r.s.scale.set(0.14);
    }
  });

  core.destroy();
  cloak.destroy();
  for (const r of ribbons) r.s.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}

/** Премиум: срыв плаща ветра на атакующем. */
export async function playWindCloakProcVfx(
  layer: Container,
  tweens: TweenManager,
  x: number,
  y: number,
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

  screenShake?.(6, 0.1);
  const burst = new Sprite(TEX.airGlow());
  burst.anchor.set(0.5);
  burst.position.set(x, y);
  glow.addChild(burst);
  const gust = new Graphics();
  crisp.addChild(gust);

  await tweens.to(0.45, (t) => {
    const e = easeOutCubic(t);
    burst.scale.set(0.5 + e * 1.4);
    burst.alpha = (1 - e) * 0.85;
    gust.clear();
    gust.circle(x, y, 12 + e * 36).stroke({ color: 0xe0f0f8, width: 3 * (1 - e) + 1, alpha: 1 - e });
    for (let i = 0; i < 8; i++) {
      const a = (Math.PI * 2 * i) / 8;
      gust
        .moveTo(x, y)
        .lineTo(x + Math.cos(a) * (20 + e * 40), y + Math.sin(a) * (20 + e * 40))
        .stroke({ color: 0xa8c8dc, width: 2, alpha: (1 - e) * 0.8 });
    }
  });

  burst.destroy();
  gust.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
