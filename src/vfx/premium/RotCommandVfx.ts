import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type Pt = { x: number; y: number };

const NECRO = 0x8aaa78;
const ROT = 0x6a8a50;

/** Премиум: приказ гнили герою и прислужникам. */
export async function playRotCommandVfx(
  layer: Container,
  tweens: TweenManager,
  hero: Pt,
  minions: Pt[],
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

  const core = new Sprite(TEX.necroGlow());
  core.anchor.set(0.5);
  core.position.set(hero.x, hero.y);
  glow.addChild(core);
  const links = new Graphics();
  crisp.addChild(links);
  const orbs = minions.map((p) => {
    const s = new Sprite(TEX.necroCore());
    s.anchor.set(0.5);
    s.blendMode = "add";
    s.position.set(p.x, p.y);
    s.scale.set(0.1);
    s.alpha = 0;
    glow.addChild(s);
    return s;
  });
  screenShake?.(5, 0.1);

  await tweens.to(0.7, (t) => {
    const e = easeOutCubic(t);
    core.scale.set(0.4 + e * 0.65);
    core.alpha = 0.7 * (1 - e * 0.35);
    links.clear();
    links.circle(hero.x, hero.y, 16 + e * 28).stroke({
      color: ROT,
      width: 2.5,
      alpha: 0.8 - e * 0.35,
    });
    for (let i = 0; i < minions.length; i++) {
      const p = minions[i]!;
      const local = Math.max(0, Math.min(1, e * 1.35 - i * 0.1));
      links.moveTo(hero.x, hero.y).lineTo(p.x, p.y).stroke({
        color: NECRO,
        width: 2,
        alpha: local * 0.55,
      });
      links.circle(p.x, p.y, 10 + local * 14).stroke({
        color: ROT,
        width: 2,
        alpha: local * 0.85,
      });
      const s = orbs[i]!;
      s.alpha = local * 0.95;
      s.scale.set(0.15 + local * 0.4);
    }
  });

  core.destroy();
  links.destroy();
  for (const s of orbs) s.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
