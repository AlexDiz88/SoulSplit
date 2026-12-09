import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type Pt = { x: number; y: number };

const NECRO = 0x8aaa78;
const NECRO_HOT = 0xd8f0c0;

/** Премиум: удар Жнеца душ. */
export async function playSoulReaperVfx(
  layer: Container,
  tweens: TweenManager,
  from: Pt,
  to: Pt,
  empowered: boolean,
  onImpact?: () => void,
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

  const scythe = new Sprite(TEX.necroGlow());
  scythe.anchor.set(0.5);
  scythe.blendMode = "add";
  glow.addChild(scythe);
  const trail = new Graphics();
  crisp.addChild(trail);
  const dist = Math.hypot(to.x - from.x, to.y - from.y);
  const dur = Math.max(0.14, dist / 1050);

  await tweens.to(dur, (t) => {
    const e = easeOutCubic(t);
    scythe.x = from.x + (to.x - from.x) * e;
    scythe.y = from.y + (to.y - from.y) * e;
    scythe.rotation = -0.8 + e * 2.2;
    scythe.scale.set((empowered ? 0.42 : 0.32) + Math.sin(t * 20) * 0.04);
    scythe.alpha = 0.7;
    trail.clear();
    trail.moveTo(from.x, from.y).lineTo(scythe.x, scythe.y).stroke({
      color: NECRO,
      width: (empowered ? 4 : 2.5) * (1 - e) + 1,
      alpha: 0.55 * (1 - e * 0.4),
    });
  });

  onImpact?.();
  screenShake?.(empowered ? 8 : 5, empowered ? 0.14 : 0.1);

  const slash = new Graphics();
  crisp.addChild(slash);
  await tweens.to(0.42, (t) => {
    const e = easeOutCubic(t);
    slash.clear();
    const R = (empowered ? 28 : 20) + e * 18;
    slash.arc(to.x, to.y, R, -2.2, -0.4).stroke({
      color: NECRO_HOT,
      width: 3.5 * (1 - e) + 1,
      alpha: 1 - e,
    });
    slash.circle(to.x, to.y, R * 0.45).stroke({
      color: NECRO,
      width: 2,
      alpha: (1 - e) * 0.7,
    });
    scythe.alpha = 1 - e;
    scythe.scale.set((empowered ? 0.5 : 0.38) + e * 0.3);
  });

  scythe.destroy();
  trail.destroy();
  slash.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
