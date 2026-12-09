import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

const COL = 0xa3b56a;

/** Премиум: готовность ответного выстрела. */
export async function playCounterShotVfx(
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

  const core = new Sprite(TEX.huntGlow());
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
  for (let i = 0; i < 10; i++) {
    const s = new Sprite(TEX.huntCore());
    s.anchor.set(0.5);
    glow.addChild(s);
    ribbons.push({ s, a: (Math.PI * 2 * i) / 10, r: radius * (0.65 + (i % 3) * 0.08) });
  }

  await tweens.to(0.75, (t) => {
    const e = easeOutCubic(t);
    core.alpha = 0.75 * (1 - e * 0.45);
    core.scale.set(0.95 + Math.sin(t * 16) * 0.1);
    const R = radius * (0.4 + e * 0.7);
    cloak.clear();
    cloak.circle(x, y, R).stroke({ color: COL, width: 3 * (1 - e * 0.4) + 1, alpha: 0.85 });
    for (let i = 0; i < 4; i++) {
      const a = (Math.PI * 2 * i) / 4 + t * 1.5;
      cloak
        .moveTo(x + Math.cos(a) * R * 0.35, y + Math.sin(a) * R * 0.35)
        .lineTo(x + Math.cos(a) * R, y + Math.sin(a) * R)
        .stroke({ color: 0xd8e8a8, width: 2, alpha: (1 - e) * 0.7 });
    }
    for (const r of ribbons) {
      const ang = r.a + t * 2.2;
      r.s.x = x + Math.cos(ang) * r.r * (0.6 + e * 0.55);
      r.s.y = y + Math.sin(ang) * r.r * (0.6 + e * 0.55);
      r.s.alpha = (1 - e * 0.6) * 0.9;
      r.s.scale.set(0.14);
    }
  });

  root.destroy({ children: true });
}

/** Премиум: срыв ответного выстрела по атакующему. */
export async function playCounterShotProcVfx(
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

  screenShake?.(7, 0.12);
  const flash = new Sprite(TEX.huntGlow());
  flash.anchor.set(0.5);
  flash.position.set(x, y);
  glow.addChild(flash);
  const ring = new Graphics();
  crisp.addChild(ring);

  await tweens.to(0.4, (t) => {
    const e = easeOutCubic(t);
    flash.scale.set(0.35 + e * 0.9);
    flash.alpha = 0.9 * (1 - e);
    ring.clear();
    ring.circle(x, y, 8 + e * 34).stroke({ color: COL, width: 3, alpha: 1 - e });
    ring.circle(x, y, 4 + e * 16).stroke({ color: 0xd8e8a8, width: 1.5, alpha: (1 - e) * 0.8 });
  });

  root.destroy({ children: true });
}
