import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type Pt = { x: number; y: number };

/** Премиум: постановка обвала. */
export async function playRockfallArmVfx(
  layer: Container,
  tweens: TweenManager,
  anchor: Pt,
  cells: Pt[],
  cellSize = 124,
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

  const core = new Sprite(TEX.earthGlow());
  core.anchor.set(0.5);
  core.position.set(anchor.x, anchor.y);
  glow.addChild(core);

  const marks = new Graphics();
  crisp.addChild(marks);
  screenShake?.(3, 0.08);

  await tweens.to(0.5, (t) => {
    const e = easeOutCubic(t);
    core.scale.set(0.25 + e * 0.45);
    core.alpha = 0.35 + Math.sin(t * 14) * 0.2;
    marks.clear();
    marks.circle(anchor.x, anchor.y, cellSize * 0.14).stroke({
      color: 0xc4a06a,
      width: 2,
      alpha: 0.4 + e * 0.35,
    });
    for (let i = 0; i < cells.length; i++) {
      const c = cells[i]!;
      const local = Math.max(0, Math.min(1, e * 1.3 - i * 0.05));
      marks.ellipse(c.x, c.y - 18, cellSize * 0.16 * local, cellSize * 0.1 * local).stroke({
        color: 0xe8d9a8,
        width: 2,
        alpha: local * 0.8,
      });
      marks
        .moveTo(c.x - 6, c.y - 28)
        .lineTo(c.x, c.y - 18)
        .lineTo(c.x + 6, c.y - 28)
        .stroke({ color: 0xc4a06a, width: 1.5, alpha: local * 0.7 });
    }
  });

  core.destroy();
  marks.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}

/** Премиум: падение глыб. */
export async function playRockfallDetonateVfx(
  layer: Container,
  tweens: TweenManager,
  _anchor: Pt,
  cells: Pt[],
  cellSize = 124,
  onDetonate?: () => void,
  screenShake?: (amp: number, dur: number) => void,
): Promise<void> {
  const root = new Container();
  root.eventMode = "none";
  layer.addChild(root);
  const glow = new Container();
  glow.blendMode = "add";
  glow.filters = [new BlurFilter({ strength: 2.4, quality: 2 })];
  root.addChild(glow);
  const crisp = new Container();
  root.addChild(crisp);

  const rocks: { g: Graphics; x: number; y0: number; delay: number }[] = [];
  for (let i = 0; i < cells.length; i++) {
    const c = cells[i]!;
    const g = new Graphics();
    crisp.addChild(g);
    rocks.push({ g, x: c.x, y0: c.y, delay: i * 0.04 });
  }

  await tweens.to(0.2, () => undefined);

  onDetonate?.();
  screenShake?.(10, 0.18);

  const blast = new Graphics();
  crisp.addChild(blast);
  const sparks: Sprite[] = [];
  for (const c of cells) {
    const s = new Sprite(TEX.earthCore());
    s.anchor.set(0.5);
    s.blendMode = "add";
    s.position.set(c.x, c.y);
    glow.addChild(s);
    sparks.push(s);
  }

  await tweens.to(0.65, (t) => {
    const e = easeOutCubic(t);
    blast.clear();
    for (let i = 0; i < rocks.length; i++) {
      const r = rocks[i]!;
      const local = Math.max(0, Math.min(1, (e - r.delay) / (1 - r.delay)));
      const y = r.y0 - 70 * (1 - local) + 8 * local;
      r.g.clear();
      r.g
        .moveTo(r.x, y - 14)
        .lineTo(r.x + 12, y)
        .lineTo(r.x + 6, y + 14)
        .lineTo(r.x - 8, y + 12)
        .lineTo(r.x - 12, y - 2)
        .closePath()
        .fill({ color: 0x8a6a3a, alpha: 0.95 * (1 - e * 0.35) });
      r.g.stroke({ color: 0xe8d9a8, width: 1.5, alpha: 1 - e * 0.4 });
      if (local > 0.85) {
        blast.ellipse(r.x, r.y0 + 8, cellSize * 0.3 * e, cellSize * 0.16 * e).fill({
          color: 0x6a4a28,
          alpha: (1 - e) * 0.45,
        });
      }
      const s = sparks[i]!;
      s.scale.set(0.15 + local * 0.4);
      s.alpha = (1 - e) * 0.85;
    }
  });

  for (const r of rocks) r.g.destroy();
  blast.destroy();
  for (const s of sparks) s.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
