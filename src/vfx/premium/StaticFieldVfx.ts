import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type Pt = { x: number; y: number };

const COL = 0xefe6c8;

/** Премиум: постановка статического поля на углах. */
export async function playStaticFieldArmVfx(
  layer: Container,
  tweens: TweenManager,
  anchor: Pt,
  corners: Pt[],
  cellSize = 124,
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

  const hub = new Sprite(TEX.lightningGlow());
  hub.anchor.set(0.5);
  hub.tint = COL;
  hub.position.set(anchor.x, anchor.y);
  glow.addChild(hub);

  const lines = new Graphics();
  crisp.addChild(lines);
  const nodes: Sprite[] = [];
  for (const c of corners) {
    const s = new Sprite(TEX.lightningCore());
    s.anchor.set(0.5);
    s.tint = COL;
    s.blendMode = "add";
    s.position.set(c.x, c.y);
    glow.addChild(s);
    nodes.push(s);
  }

  await tweens.to(0.55, (t) => {
    const e = easeOutCubic(t);
    hub.scale.set(0.25 + e * 0.35);
    hub.alpha = 0.7 * (1 - e * 0.3);
    lines.clear();
    lines.circle(anchor.x, anchor.y, cellSize * 0.12).stroke({
      color: COL,
      width: 2,
      alpha: 0.55,
    });
    for (let i = 0; i < corners.length; i++) {
      const c = corners[i]!;
      const local = Math.max(0, Math.min(1, e * 1.25 - i * 0.06));
      lines.moveTo(anchor.x, anchor.y).lineTo(c.x, c.y).stroke({
        color: COL,
        width: 1.5,
        alpha: local * 0.65,
      });
      lines.circle(c.x, c.y, cellSize * 0.22 * local).stroke({
        color: COL,
        width: 2.2,
        alpha: local * 0.85,
      });
      nodes[i]!.scale.set(0.12 + local * 0.25);
      nodes[i]!.alpha = local * 0.95;
    }
  });

  hub.destroy();
  lines.destroy();
  for (const n of nodes) n.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}

/** Тик поля на клетке. */
export async function playStaticFieldTickVfx(
  layer: Container,
  tweens: TweenManager,
  at: Pt,
): Promise<void> {
  const root = new Container();
  root.eventMode = "none";
  layer.addChild(root);
  const glow = new Container();
  glow.blendMode = "add";
  root.addChild(glow);
  const crisp = new Container();
  root.addChild(crisp);

  const core = new Sprite(TEX.lightningCore());
  core.anchor.set(0.5);
  core.tint = COL;
  core.position.set(at.x, at.y);
  glow.addChild(core);
  const ring = new Graphics();
  crisp.addChild(ring);

  await tweens.to(0.28, (t) => {
    const e = easeOutCubic(t);
    core.scale.set(0.18 + e * 0.28);
    core.alpha = 1 - e;
    ring.clear();
    ring.circle(at.x, at.y, 8 + e * 20).stroke({
      color: COL,
      width: 2 * (1 - e),
      alpha: 1 - e,
    });
  });

  core.destroy();
  ring.destroy();
  root.destroy({ children: true });
}
