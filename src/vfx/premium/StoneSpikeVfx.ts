import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

/** Премиум: каменный шип из-под ног. */
export async function playStoneSpikeVfx(
  layer: Container,
  tweens: TweenManager,
  x: number,
  y: number,
  onImpact?: () => void,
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

  const rumble = new Sprite(TEX.earthGlow());
  rumble.anchor.set(0.5);
  rumble.position.set(x, y + 18);
  rumble.scale.set(0.2);
  glow.addChild(rumble);

  await tweens.to(0.18, (t) => {
    rumble.scale.set(0.25 + t * 0.55);
    rumble.alpha = 0.4 + t * 0.4;
  });

  onImpact?.();
  screenShake?.(8, 0.14);

  const spike = new Graphics();
  crisp.addChild(spike);
  const shards: { g: Graphics; vx: number; vy: number }[] = [];
  for (let i = 0; i < 8; i++) {
    const g = new Graphics();
    crisp.addChild(g);
    const ang = -Math.PI / 2 + (Math.random() - 0.5) * 1.4;
    shards.push({
      g,
      vx: Math.cos(ang) * (50 + Math.random() * 80),
      vy: Math.sin(ang) * (70 + Math.random() * 90),
    });
  }

  await tweens.to(0.55, (t) => {
    const e = easeOutCubic(t);
    rumble.alpha = (1 - e) * 0.5;
    rumble.scale.set(0.8 + e * 0.6);
    spike.clear();
    const h = 18 + e * 42;
    spike
      .moveTo(x, y + 22)
      .lineTo(x - 10 * (1 - e * 0.3), y + 22 - h * 0.45)
      .lineTo(x, y + 22 - h)
      .lineTo(x + 10 * (1 - e * 0.3), y + 22 - h * 0.45)
      .closePath()
      .fill({ color: 0xa88858, alpha: 0.95 * (1 - e * 0.35) });
    spike
      .moveTo(x, y + 22 - h)
      .lineTo(x - 4, y + 10)
      .lineTo(x + 4, y + 10)
      .closePath()
      .fill({ color: 0xe8d9a8, alpha: 0.85 * (1 - e) });
    for (const s of shards) {
      s.g.clear();
      s.g
        .moveTo(0, -4)
        .lineTo(3, 0)
        .lineTo(0, 4)
        .lineTo(-3, 0)
        .closePath()
        .fill({ color: 0xc4a06a, alpha: 1 - e });
      s.g.x = x + s.vx * e;
      s.g.y = y + 10 + s.vy * e + 30 * e * e;
      s.g.rotation = e * 4;
    }
  });

  rumble.destroy();
  spike.destroy();
  for (const s of shards) s.g.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
