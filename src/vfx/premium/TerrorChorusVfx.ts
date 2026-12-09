import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type Pt = { x: number; y: number };

const COL = 0xe0a0c4;

/** Премиум: хор ужаса - волна страха по полю. */
export async function playTerrorChorusVfx(
  layer: Container,
  tweens: TweenManager,
  origin: Pt,
  targets: Pt[],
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

  const mouth = new Sprite(TEX.mindGlow());
  mouth.anchor.set(0.5);
  mouth.position.set(origin.x, origin.y);
  glow.addChild(mouth);

  const echoes: Sprite[] = [];
  for (let i = 0; i < 6; i++) {
    const s = new Sprite(TEX.mindCore());
    s.anchor.set(0.5);
    s.position.set(origin.x, origin.y);
    s.alpha = 0.5;
    glow.addChild(s);
    echoes.push(s);
  }

  const wave = new Graphics();
  crisp.addChild(wave);

  await tweens.to(0.35, (t) => {
    const e = easeOutCubic(t);
    mouth.scale.set(0.4 + e * 0.7);
    mouth.alpha = 0.45 + e * 0.35;
    for (let i = 0; i < echoes.length; i++) {
      const a = (Math.PI * 2 * i) / echoes.length + t * 3;
      echoes[i]!.position.set(origin.x + Math.cos(a) * (20 + e * 30), origin.y + Math.sin(a) * (20 + e * 30));
      echoes[i]!.scale.set(0.14);
    }
  });

  onImpact?.();
  screenShake?.(8, 0.14);

  await tweens.to(0.55, (t) => {
    const e = easeOutCubic(t);
    wave.clear();
    for (const tgt of targets) {
      wave.circle(tgt.x, tgt.y, 8 + e * 24).stroke({
        color: COL,
        width: 2.2,
        alpha: (1 - e) * 0.9,
      });
      wave.circle(tgt.x, tgt.y, 4 + e * 12).stroke({
        color: 0xffd0e8,
        width: 1.4,
        alpha: (1 - e) * 0.7,
      });
    }
    mouth.alpha = (1 - e) * 0.7;
    for (const s of echoes) s.alpha = (1 - e) * 0.5;
  });

  mouth.destroy();
  wave.destroy();
  for (const s of echoes) s.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
