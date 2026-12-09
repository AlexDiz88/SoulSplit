import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type Pt = { x: number; y: number };
const FIRE = 0xff7a3d;

/** Премиум: постановка падения жара (заряд над клеткой). */
export async function playHeatFallArmVfx(
  layer: Container,
  tweens: TweenManager,
  cell: Pt,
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

  const core = new Sprite(TEX.fireGlow());
  core.anchor.set(0.5);
  core.position.set(cell.x, cell.y - 40);
  core.tint = FIRE;
  glow.addChild(core);

  const marks = new Graphics();
  crisp.addChild(marks);
  screenShake?.(3, 0.08);

  await tweens.to(0.5, (t) => {
    const e = easeOutCubic(t);
    core.scale.set(0.25 + e * 0.5);
    core.alpha = 0.4 + Math.sin(t * 14) * 0.2;
    marks.clear();
    marks.circle(cell.x, cell.y, cellSize * 0.16).stroke({
      color: FIRE,
      width: 2,
      alpha: 0.4 + e * 0.4,
    });
    marks
      .moveTo(cell.x - 10, cell.y - 36)
      .lineTo(cell.x, cell.y - 22)
      .lineTo(cell.x + 10, cell.y - 36)
      .stroke({ color: 0xffc090, width: 2, alpha: 0.5 + e * 0.4 });
  });

  core.destroy();
  marks.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}

/** Премиум: падение раскалённого камня. */
export async function playHeatFallDetonateVfx(
  layer: Container,
  tweens: TweenManager,
  cell: Pt,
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

  const rock = new Graphics();
  crisp.addChild(rock);
  const trail = new Sprite(TEX.fireGlow());
  trail.anchor.set(0.5);
  trail.tint = FIRE;
  glow.addChild(trail);

  await tweens.to(0.28, (t) => {
    const e = easeOutCubic(t);
    const y = cell.y - 90 + e * 90;
    rock.clear();
    rock.roundRect(cell.x - 14, y - 14, 28, 28, 4).fill({ color: 0x6a3020, alpha: 0.95 });
    rock.roundRect(cell.x - 14, y - 14, 28, 28, 4).stroke({ color: FIRE, width: 2, alpha: 0.9 });
    trail.position.set(cell.x, y);
    trail.scale.set(0.35 + e * 0.25);
    trail.alpha = 0.55;
  });

  onDetonate?.();
  screenShake?.(11, 0.18);

  const blast = new Graphics();
  crisp.addChild(blast);
  const sparks: Sprite[] = [];
  for (let i = 0; i < 14; i++) {
    const s = new Sprite(TEX.fireCore());
    s.anchor.set(0.5);
    s.tint = FIRE;
    s.position.set(cell.x, cell.y);
    glow.addChild(s);
    sparks.push(s);
  }

  await tweens.to(0.55, (t) => {
    const e = easeOutCubic(t);
    rock.alpha = 1 - e;
    trail.alpha = (1 - e) * 0.4;
    blast.clear();
    blast.circle(cell.x, cell.y, cellSize * 0.18 + e * cellSize * 0.35).stroke({
      color: FIRE,
      width: 3.5,
      alpha: (1 - e) * 0.9,
    });
    blast.circle(cell.x, cell.y, cellSize * 0.12).fill({ color: 0xffc090, alpha: (1 - e) * 0.4 });
    for (let i = 0; i < sparks.length; i++) {
      const a = (Math.PI * 2 * i) / sparks.length;
      const s = sparks[i]!;
      s.x = cell.x + Math.cos(a) * (30 + e * 70);
      s.y = cell.y + Math.sin(a) * (30 + e * 70);
      s.alpha = 1 - e;
      s.scale.set(0.14 * (1 - e * 0.4));
    }
  });

  rock.destroy();
  trail.destroy();
  blast.destroy();
  for (const s of sparks) s.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
