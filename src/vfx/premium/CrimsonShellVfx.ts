import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

const BLOOD = 0xd45454;

/** Премиум: багровая оболочка - щит из крови. */
export async function playCrimsonShellVfx(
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
  glow.filters = [new BlurFilter({ strength: 2.2, quality: 2 })];
  root.addChild(glow);
  const crisp = new Container();
  root.addChild(crisp);

  const core = new Sprite(TEX.bloodGlow());
  core.anchor.set(0.5);
  core.tint = BLOOD;
  core.position.set(x, y);
  glow.addChild(core);

  await tweens.to(0.18, (t) => {
    core.scale.set(0.4 + t * 0.7);
    core.alpha = 0.5 + t * 0.4;
  });
  screenShake?.(4, 0.08);

  const shell = new Graphics();
  crisp.addChild(shell);
  const plates: Sprite[] = [];
  for (let i = 0; i < 10; i++) {
    const s = new Sprite(TEX.bloodGlow());
    s.anchor.set(0.5);
    s.blendMode = "add";
    s.tint = i % 2 ? 0xff7070 : BLOOD;
    glow.addChild(s);
    plates.push(s);
  }

  await tweens.to(0.8, (t) => {
    const e = easeOutCubic(t);
    core.scale.set(0.9 + Math.sin(t * 16) * 0.1);
    core.alpha = 0.7 * (1 - e * 0.45);
    shell.clear();
    const R = radius * (0.55 + e * 0.45);
    shell.circle(x, y, R).stroke({ color: BLOOD, width: 3.5, alpha: 0.85 - e * 0.35 });
    shell.circle(x, y, R * 0.72).stroke({ color: 0xff9090, width: 2, alpha: 0.7 - e * 0.3 });
    for (let i = 0; i < plates.length; i++) {
      const a = (Math.PI * 2 * i) / plates.length + t * 1.4;
      const p = plates[i]!;
      p.x = x + Math.cos(a) * R;
      p.y = y + Math.sin(a) * R;
      p.scale.set(0.12 + Math.sin(t * 10 + i) * 0.03);
      p.alpha = (1 - e * 0.55) * 0.85;
    }
  });

  core.destroy();
  shell.destroy();
  for (const p of plates) p.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
