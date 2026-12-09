import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type Pt = { x: number; y: number };

const COL = 0xe0a0c4;

/** Премиум: молчание мысли - гашение заклинания. */
export async function playThoughtSilenceVfx(
  layer: Container,
  tweens: TweenManager,
  from: Pt,
  to: Pt,
  onImpact?: () => void,
  screenShake?: (amp: number, dur: number) => void,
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

  const mote = new Sprite(TEX.mindCore());
  mote.anchor.set(0.5);
  mote.blendMode = "add";
  glow.addChild(mote);
  const trail = new Sprite(TEX.mindGlow());
  trail.anchor.set(0.5);
  trail.blendMode = "add";
  trail.alpha = 0.45;
  glow.addChild(trail);

  const dist = Math.hypot(to.x - from.x, to.y - from.y);
  const dur = Math.max(0.14, dist / 1180);

  await tweens.to(dur, (t) => {
    const x = from.x + (to.x - from.x) * t;
    const y = from.y + (to.y - from.y) * t;
    mote.position.set(x, y);
    mote.scale.set(0.2 + Math.sin(t * 24) * 0.04);
    trail.position.set(x, y);
    trail.scale.set(0.32);
  });

  onImpact?.();
  screenShake?.(4, 0.08);

  const seal = new Graphics();
  crisp.addChild(seal);
  const hush: Sprite[] = [];
  for (let i = 0; i < 5; i++) {
    const s = new Sprite(TEX.mindCore());
    s.anchor.set(0.5);
    s.blendMode = "add";
    glow.addChild(s);
    hush.push(s);
  }

  await tweens.to(0.48, (t) => {
    const e = easeOutCubic(t);
    seal.clear();
    seal.circle(to.x, to.y, 10 + e * 20).stroke({ color: COL, width: 2.2, alpha: 1 - e * 0.7 });
    seal
      .moveTo(to.x - 18 * (1 - e * 0.3), to.y)
      .lineTo(to.x + 18 * (1 - e * 0.3), to.y)
      .stroke({ color: 0xffd8ec, width: 2.5, alpha: (1 - e) * 0.9 });
    mote.alpha = 1 - e;
    trail.alpha = (1 - e) * 0.4;
    for (let i = 0; i < hush.length; i++) {
      const a = -Math.PI / 2 + (i / (hush.length - 1)) * Math.PI;
      const r = 8 + e * 28;
      hush[i]!.position.set(to.x + Math.cos(a) * r, to.y + Math.sin(a) * r * 0.55);
      hush[i]!.scale.set(0.1 * (1 - e * 0.5));
      hush[i]!.alpha = (1 - e) * 0.85;
    }
  });

  mote.destroy();
  trail.destroy();
  seal.destroy();
  for (const s of hush) s.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
