import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type Pt = { x: number; y: number };

const NECRO = 0x8aaa78;

/** Премиум: погребальная пыль на диагоналях. */
export async function playGraveDustVfx(
  layer: Container,
  tweens: TweenManager,
  anchor: Pt,
  cells: Pt[],
  cellSize = 124,
  onImpact?: () => void,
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

  const hub = new Sprite(TEX.smoke());
  hub.anchor.set(0.5);
  hub.tint = NECRO;
  hub.position.set(anchor.x, anchor.y);
  glow.addChild(hub);

  const puffs: Sprite[] = [];
  for (const c of cells) {
    const s = new Sprite(TEX.necroGlow());
    s.anchor.set(0.5);
    s.position.set(c.x, c.y);
    s.scale.set(0.1);
    s.alpha = 0;
    glow.addChild(s);
    puffs.push(s);
  }
  const marks = new Graphics();
  crisp.addChild(marks);
  screenShake?.(4, 0.1);

  await tweens.to(0.55, (t) => {
    const e = easeOutCubic(t);
    hub.scale.set(0.35 + e * 0.55);
    hub.alpha = 0.55 * (1 - e * 0.4);
    marks.clear();
    for (let i = 0; i < cells.length; i++) {
      const c = cells[i]!;
      const local = Math.max(0, Math.min(1, e * 1.35 - i * 0.08));
      const s = puffs[i]!;
      s.scale.set(0.15 + local * 0.45);
      s.alpha = local * 0.85;
      marks.circle(c.x, c.y, cellSize * 0.22 * local).stroke({
        color: NECRO,
        width: 2,
        alpha: local * 0.75,
      });
      marks.moveTo(anchor.x, anchor.y).lineTo(c.x, c.y).stroke({
        color: 0xb8d0a0,
        width: 1.2,
        alpha: local * 0.35,
      });
    }
  });

  onImpact?.();
  screenShake?.(5, 0.1);

  await tweens.to(0.35, (t) => {
    for (const s of puffs) {
      s.alpha = (1 - t) * 0.7;
      s.scale.set(0.5 + t * 0.25);
    }
    hub.alpha = (1 - t) * 0.3;
  });

  hub.destroy();
  for (const s of puffs) s.destroy();
  marks.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
