import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type Pt = { x: number; y: number };

const COL = 0xe0a0c4;

/** Премиум: поле забытья - постановка шахматного узора. */
export async function playOblivionFieldVfx(
  layer: Container,
  tweens: TweenManager,
  anchor: Pt,
  cells: Pt[],
  cellSize = 124,
  onArm?: () => void,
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

  const hub = new Sprite(TEX.mindGlow());
  hub.anchor.set(0.5);
  hub.position.set(anchor.x, anchor.y);
  glow.addChild(hub);
  const lines = new Graphics();
  crisp.addChild(lines);
  const pads: Sprite[] = [];
  for (const c of cells) {
    const s = new Sprite(TEX.mindCore());
    s.anchor.set(0.5);
    s.blendMode = "add";
    s.position.set(c.x, c.y);
    s.scale.set(0.08);
    glow.addChild(s);
    pads.push(s);
  }

  await tweens.to(0.45, (t) => {
    const e = easeOutCubic(t);
    hub.scale.set(0.25 + e * 0.45);
    hub.alpha = 0.35 + e * 0.35;
    lines.clear();
    for (let i = 0; i < cells.length; i++) {
      const c = cells[i]!;
      lines.moveTo(anchor.x, anchor.y).lineTo(c.x, c.y).stroke({
        color: COL,
        width: 1.4,
        alpha: 0.3 + e * 0.4,
      });
      lines.circle(c.x, c.y, cellSize * 0.2 + e * cellSize * 0.08).stroke({
        color: 0xffd0e8,
        width: 1.8,
        alpha: 0.45 + e * 0.4,
      });
      pads[i]!.scale.set(0.12 + e * 0.18);
      pads[i]!.alpha = 0.5 + e * 0.45;
    }
  });

  onArm?.();
  screenShake?.(4, 0.08);

  await tweens.to(0.32, (t) => {
    const e = easeOutCubic(t);
    hub.alpha = (1 - e) * 0.5;
    lines.alpha = 1 - e;
    for (const p of pads) p.alpha = (1 - e) * 0.85;
  });

  hub.destroy();
  lines.destroy();
  for (const p of pads) p.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
