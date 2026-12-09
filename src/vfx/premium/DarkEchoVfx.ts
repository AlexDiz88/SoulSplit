import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

const DARK = 0x8a74b0;
const EDGE = 0xd4c4f0;

/** Премиум: готовность отзвука тьмы. */
export async function playDarkEchoAuraVfx(
  layer: Container,
  tweens: TweenManager,
  x: number,
  y: number,
  radius = 48,
): Promise<void> {
  const root = new Container();
  root.eventMode = "none";
  layer.addChild(root);
  const glow = new Container();
  glow.blendMode = "add";
  glow.filters = [new BlurFilter({ strength: 2.1, quality: 2 })];
  root.addChild(glow);
  const crisp = new Container();
  root.addChild(crisp);

  const aura = new Sprite(TEX.darkGlow());
  aura.anchor.set(0.5);
  aura.tint = DARK;
  aura.position.set(x, y);
  glow.addChild(aura);
  const ring = new Graphics();
  crisp.addChild(ring);
  const echoes: Sprite[] = [];
  for (let i = 0; i < 8; i++) {
    const s = new Sprite(TEX.darkCore());
    s.anchor.set(0.5);
    s.tint = EDGE;
    glow.addChild(s);
    echoes.push(s);
  }

  await tweens.to(0.5, (t) => {
    const e = easeOutCubic(t);
    aura.scale.set(0.3 + e * 0.85);
    aura.alpha = 0.55 * (1 - t * 0.25);
    ring.clear();
    const r = radius * (0.5 + e * 0.5);
    ring.circle(x, y, r).stroke({ color: EDGE, width: 2.4, alpha: 0.7 });
    ring.circle(x, y, r * 0.65).stroke({ color: DARK, width: 1.5, alpha: 0.45 });
    for (let i = 0; i < echoes.length; i++) {
      const a = (Math.PI * 2 * i) / echoes.length + t * 4;
      echoes[i]!.position.set(x + Math.cos(a) * r * 0.85, y + Math.sin(a) * r * 0.85);
      echoes[i]!.scale.set(0.1 + e * 0.08);
      echoes[i]!.alpha = 0.7 * e;
    }
  });

  await tweens.to(0.28, (t) => {
    const a = 1 - t;
    aura.alpha = a * 0.3;
    ring.alpha = a;
    for (const s of echoes) s.alpha = a * 0.4;
  });

  aura.destroy();
  ring.destroy();
  for (const s of echoes) s.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}

/** Премиум: срабатывание отзвука на атакующем. */
export async function playDarkEchoProcVfx(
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
  glow.filters = [new BlurFilter({ strength: 2.2, quality: 2 })];
  root.addChild(glow);
  const crisp = new Container();
  root.addChild(crisp);

  const burst = new Sprite(TEX.darkGlow());
  burst.anchor.set(0.5);
  burst.tint = EDGE;
  burst.position.set(x, y);
  glow.addChild(burst);
  const ring = new Graphics();
  crisp.addChild(ring);
  screenShake?.(5, 0.1);

  await tweens.to(0.4, (t) => {
    const e = easeOutCubic(t);
    burst.scale.set(0.25 + e * 0.7);
    burst.alpha = 0.85 * (1 - e);
    ring.clear();
    ring.circle(x, y, 12 + e * 34).stroke({ color: DARK, width: 2.5, alpha: 1 - e });
    ring.circle(x, y, 6 + e * 16).stroke({ color: EDGE, width: 1.5, alpha: (1 - e) * 0.8 });
  });

  burst.destroy();
  ring.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
