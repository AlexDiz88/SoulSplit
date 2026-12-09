import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { TEX } from "../textures";

const STEEL = 0xa8b0bc;
const STEEL_HOT = 0xd8dee8;

/** Премиум: шестерённый панцирь вокруг героя. */
export async function playGearCarapaceVfx(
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
  glow.filters = [new BlurFilter({ strength: 2, quality: 2 })];
  root.addChild(glow);
  const crisp = new Container();
  root.addChild(crisp);

  const aura = new Sprite(TEX.steelGlow());
  aura.anchor.set(0.5);
  aura.position.set(x, y);
  glow.addChild(aura);
  const plates = new Graphics();
  crisp.addChild(plates);
  const cogs: Sprite[] = [];
  for (let i = 0; i < 6; i++) {
    const s = new Sprite(TEX.steelCore());
    s.anchor.set(0.5);
    glow.addChild(s);
    cogs.push(s);
  }

  await tweens.to(0.55, (t) => {
    aura.scale.set((radius / 64) * (0.4 + t * 0.9));
    aura.alpha = 0.4 + t * 0.45;
    plates.clear();
    const r = radius * (0.55 + t * 0.45);
    for (let i = 0; i < 8; i++) {
      const a0 = (Math.PI * 2 * i) / 8 + t * 0.8;
      const a1 = a0 + Math.PI / 10;
      plates
        .moveTo(x + Math.cos(a0) * r * 0.7, y + Math.sin(a0) * r * 0.7)
        .lineTo(x + Math.cos(a0) * r, y + Math.sin(a0) * r)
        .lineTo(x + Math.cos(a1) * r, y + Math.sin(a1) * r)
        .lineTo(x + Math.cos(a1) * r * 0.7, y + Math.sin(a1) * r * 0.7)
        .stroke({ color: STEEL_HOT, width: 2.2, alpha: 0.35 + t * 0.55 });
    }
    plates.circle(x, y, r * 0.42).stroke({ color: STEEL, width: 2, alpha: 0.5 + t * 0.4 });
    for (let i = 0; i < cogs.length; i++) {
      const a = (Math.PI * 2 * i) / cogs.length + t * 4;
      cogs[i]!.position.set(x + Math.cos(a) * r * 0.85, y + Math.sin(a) * r * 0.85);
      cogs[i]!.scale.set(0.12 + t * 0.08);
      cogs[i]!.alpha = 0.5 + t * 0.4;
    }
  });

  await tweens.to(0.28, (t) => {
    aura.alpha = 0.85 * (1 - t);
    plates.alpha = 1 - t;
    for (const c of cogs) c.alpha = (1 - t) * 0.7;
  });

  root.destroy({ children: true });
}
