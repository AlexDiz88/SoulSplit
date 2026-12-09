import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type Pt = { x: number; y: number };

const NECRO = 0x8aaa78;
const HEAL = 0x6fcf6a;

/** Премиум: поглощение прислужника в героя. */
export async function playDevourMinionVfx(
  layer: Container,
  tweens: TweenManager,
  fromMinion: Pt,
  toHero: Pt,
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

  const orb = new Sprite(TEX.necroGlow());
  orb.anchor.set(0.5);
  orb.position.set(fromMinion.x, fromMinion.y);
  glow.addChild(orb);
  const path = new Graphics();
  crisp.addChild(path);
  screenShake?.(5, 0.1);

  await tweens.to(0.55, (t) => {
    const e = easeOutCubic(t);
    orb.x = fromMinion.x + (toHero.x - fromMinion.x) * e;
    orb.y = fromMinion.y + (toHero.y - fromMinion.y) * e;
    orb.scale.set(0.55 * (1 - e * 0.35));
    orb.alpha = 0.85;
    path.clear();
    path.moveTo(fromMinion.x, fromMinion.y).lineTo(orb.x, orb.y).stroke({
      color: NECRO,
      width: 2.5 * (1 - e) + 1,
      alpha: 0.55 * (1 - e * 0.3),
    });
  });

  const shell = new Graphics();
  crisp.addChild(shell);
  await tweens.to(0.45, (t) => {
    const e = easeOutCubic(t);
    shell.clear();
    shell.circle(toHero.x, toHero.y, 14 + e * 28).stroke({
      color: HEAL,
      width: 2.5 * (1 - e) + 1,
      alpha: 1 - e * 0.5,
    });
    shell.circle(toHero.x, toHero.y, 10 + e * 18).stroke({
      color: NECRO,
      width: 2,
      alpha: (1 - e) * 0.8,
    });
    orb.alpha = 1 - e;
    orb.scale.set(0.35 + e * 0.5);
  });

  orb.destroy();
  path.destroy();
  shell.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
