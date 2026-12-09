import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type Pt = { x: number; y: number };
const STEALTH = 0x9b7bb8;
const STEALTH_LIGHT = 0xd4c0e8;
const SMOKE = 0x7a6a88;

/** Премиум: дымовая завеса - ортогональное кольцо. */
export async function playSmokeScreenVfx(
  layer: Container,
  tweens: TweenManager,
  anchor: Pt,
  ringCells: Pt[],
  cellSize = 124,
  onImpact?: () => void,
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

  const core = new Sprite(TEX.shadowGlow());
  core.anchor.set(0.5);
  core.position.set(anchor.x, anchor.y);
  core.tint = SMOKE;
  glow.addChild(core);
  const lines = new Graphics();
  crisp.addChild(lines);
  const nodes: Sprite[] = [];
  for (const c of ringCells) {
    const s = new Sprite(TEX.shadowGlow());
    s.anchor.set(0.5);
    s.tint = STEALTH_LIGHT;
    s.position.set(c.x, c.y);
    s.scale.set(0.1);
    glow.addChild(s);
    nodes.push(s);
  }

  await tweens.to(0.42, (t) => {
    const e = easeOutCubic(t);
    core.scale.set(0.32 + e * 0.6);
    core.alpha = 0.4 + Math.sin(t * 14) * 0.18;
    lines.clear();
    for (let i = 0; i < ringCells.length; i++) {
      const c = ringCells[i]!;
      const local = Math.max(0, Math.min(1, e * 1.3 - i * 0.05));
      lines.moveTo(anchor.x, anchor.y).lineTo(c.x, c.y).stroke({
        color: STEALTH,
        width: 1.6,
        alpha: local * 0.4,
      });
      lines.circle(c.x, c.y, cellSize * 0.2 * local).stroke({
        color: STEALTH_LIGHT,
        width: 2,
        alpha: local * 0.75,
      });
      const n = nodes[i]!;
      n.scale.set(0.14 + local * 0.28);
      n.alpha = 0.4 + local * 0.5;
      n.rotation = t * 1.5 + i;
    }
  });

  screenShake?.(5, 0.1);
  onImpact?.();

  await tweens.to(0.42, (t) => {
    const e = easeOutCubic(t);
    lines.clear();
    for (let i = 0; i < ringCells.length; i++) {
      const c = ringCells[i]!;
      lines.circle(c.x, c.y, cellSize * (0.22 + e * 0.28)).stroke({
        color: i % 2 ? STEALTH_LIGHT : SMOKE,
        width: 2.4 * (1 - e) + 1,
        alpha: (1 - e) * 0.85,
      });
      const n = nodes[i]!;
      n.scale.set(0.4 * (1 - e * 0.3));
      n.alpha = (1 - e) * 0.9;
    }
    core.alpha = (1 - e) * 0.5;
  });

  core.destroy();
  lines.destroy();
  for (const n of nodes) n.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
