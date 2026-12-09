import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

/** Премиум: двойник рядом с героем. */
export async function playImageReflectVfx(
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
  glow.filters = [new BlurFilter({ strength: 2.2, quality: 2 })];
  root.addChild(glow);
  const crisp = new Container();
  root.addChild(crisp);

  const twin = new Sprite(TEX.illusionGlow());
  twin.anchor.set(0.5);
  twin.position.set(x + radius * 0.55, y - 4);
  glow.addChild(twin);
  const aura = new Sprite(TEX.illusionCore());
  aura.anchor.set(0.5);
  aura.position.set(x, y);
  glow.addChild(aura);
  const rings = new Graphics();
  crisp.addChild(rings);
  const motes: Sprite[] = [];
  for (let i = 0; i < 12; i++) {
    const s = new Sprite(TEX.illusionCore());
    s.anchor.set(0.5);
    s.scale.set(0.08);
    glow.addChild(s);
    motes.push(s);
  }

  await tweens.to(0.65, (t) => {
    const e = easeOutCubic(t);
    twin.scale.set(0.35 + e * 0.55);
    twin.alpha = 0.35 + Math.sin(t * 14) * 0.2;
    twin.x = x + radius * (0.35 + e * 0.25);
    aura.scale.set(0.4 + e * 0.7);
    aura.alpha = 0.45 * (1 - t * 0.25);
    rings.clear();
    const r = radius * (0.5 + e * 0.55);
    rings.circle(x, y, r).stroke({ color: 0x8eb8d4, width: 2.5, alpha: 0.7 });
    rings.circle(twin.x, twin.y, r * 0.55).stroke({ color: 0xd8f0ff, width: 1.8, alpha: 0.55 });
    for (let i = 0; i < motes.length; i++) {
      const a = (Math.PI * 2 * i) / motes.length + t * 2.2;
      const rr = r * (0.7 + Math.sin(t * 8 + i) * 0.08);
      motes[i]!.position.set(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
      motes[i]!.alpha = 0.4 + e * 0.45;
    }
  });

  await tweens.to(0.28, (t) => {
    const a = 1 - t;
    twin.alpha *= a;
    aura.alpha *= a;
    rings.alpha = a;
    for (const m of motes) m.alpha *= a;
  });

  twin.destroy();
  aura.destroy();
  rings.destroy();
  for (const m of motes) m.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}

/** Двойник разбит ударом. */
export async function playImageReflectProcVfx(
  layer: Container,
  tweens: TweenManager,
  x: number,
  y: number,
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

  const flash = new Sprite(TEX.illusionGlow());
  flash.anchor.set(0.5);
  flash.position.set(x, y);
  glow.addChild(flash);
  const glass = new Graphics();
  crisp.addChild(glass);
  const shards: { a: number; spd: number; s: Sprite }[] = [];
  for (let i = 0; i < 16; i++) {
    const s = new Sprite(TEX.illusionCore());
    s.anchor.set(0.5);
    s.position.set(x, y);
    glow.addChild(s);
    shards.push({ a: (Math.PI * 2 * i) / 16, spd: 50 + Math.random() * 80, s });
  }

  await tweens.to(0.48, (t) => {
    const e = easeOutCubic(t);
    flash.scale.set(0.5 + e * 1.1);
    flash.alpha = (1 - e) * 0.85;
    glass.clear();
    glass.circle(x, y, 12 + e * 36).stroke({ color: 0xd8f0ff, width: 2.5, alpha: 1 - e });
    for (const sh of shards) {
      sh.s.x = x + Math.cos(sh.a) * sh.spd * e;
      sh.s.y = y + Math.sin(sh.a) * sh.spd * e - 20 * e;
      sh.s.alpha = 1 - e;
      sh.s.rotation = sh.a + t * 5;
      sh.s.scale.set(0.14 * (1 - e * 0.4));
    }
  });

  flash.destroy();
  glass.destroy();
  for (const sh of shards) sh.s.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
