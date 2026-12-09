import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type Pt = { x: number; y: number };
type CellHit = { x: number; y: number; full: boolean };

const DARK = 0x8a74b0;
const EDGE = 0xd4c4f0;

/** Премиум: клин затмения. */
export async function playEclipseWedgeVfx(
  layer: Container,
  tweens: TweenManager,
  anchor: Pt,
  cells: CellHit[],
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

  const tip = new Sprite(TEX.darkGlow());
  tip.anchor.set(0.5);
  tip.tint = DARK;
  tip.position.set(anchor.x, anchor.y);
  glow.addChild(tip);

  await tweens.to(0.22, (t) => {
    tip.scale.set(0.2 + t * 0.5);
    tip.alpha = 0.5 + t * 0.4;
  });

  const blade = new Graphics();
  crisp.addChild(blade);
  const sparks: Sprite[] = [];
  for (const c of cells) {
    const s = new Sprite(c.full ? TEX.darkGlow() : TEX.darkCore());
    s.anchor.set(0.5);
    s.tint = EDGE;
    s.position.set(c.x, c.y);
    s.scale.set(0.08);
    glow.addChild(s);
    sparks.push(s);
  }

  let impactDone = false;
  await tweens.to(0.55, (t) => {
    const e = easeOutCubic(t);
    if (!impactDone && e >= 0.4) {
      impactDone = true;
      onImpact?.();
      screenShake?.(7, 0.12);
    }
    blade.clear();
    if (cells.length >= 3) {
      const a = cells.find((c) => c.full) ?? cells[0]!;
      const b = cells.find((c) => !c.full) ?? cells[1]!;
      const c = cells.filter((x) => !x.full)[1] ?? b;
      blade
        .moveTo(a.x, a.y)
        .lineTo(b.x, b.y)
        .lineTo(c.x, c.y)
        .closePath()
        .stroke({ color: EDGE, width: 2.5, alpha: (1 - e * 0.4) * 0.85 })
        .fill({ color: DARK, alpha: (1 - e) * 0.25 });
    }
    for (let i = 0; i < cells.length; i++) {
      const c = cells[i]!;
      const local = Math.max(0, Math.min(1, e * 1.3 - i * 0.08));
      sparks[i]!.scale.set((c.full ? 0.35 : 0.22) * local);
      sparks[i]!.alpha = 0.4 + local * 0.5;
      blade.circle(c.x, c.y, cellSize * (c.full ? 0.22 : 0.16) * local).stroke({
        color: EDGE,
        width: 2,
        alpha: local * 0.75,
      });
    }
  });

  tip.destroy();
  blade.destroy();
  for (const s of sparks) s.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
