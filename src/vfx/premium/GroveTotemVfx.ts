import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type Pt = { x: number; y: number };

const COL = 0x6aaa62;
const WOOD = 0x8a6a40;
const HOT_LEAF = 0xb8e0a0;

/** Установка тотема рощи. */
export async function playGroveTotemPlaceVfx(
  layer: Container,
  tweens: TweenManager,
  at: Pt,
  cellSize = 124,
): Promise<void> {
  const root = new Container();
  root.eventMode = "none";
  layer.addChild(root);
  const glow = new Container();
  glow.blendMode = "add";
  glow.filters = [new BlurFilter({ strength: 1.8, quality: 2 })];
  root.addChild(glow);
  const crisp = new Container();
  root.addChild(crisp);

  const pad = new Sprite(TEX.natureGlow());
  pad.anchor.set(0.5);
  pad.position.set(at.x, at.y);
  glow.addChild(pad);
  const totem = new Graphics();
  crisp.addChild(totem);

  await tweens.to(0.45, (t) => {
    const e = easeOutCubic(t);
    pad.scale.set(0.25 + e * 0.65);
    pad.alpha = 0.35 + e * 0.45;
    const h = cellSize * (0.2 + e * 0.45);
    const w = cellSize * 0.18;
    totem.clear();
    totem.roundRect(at.x - w / 2, at.y - h * 0.85, w, h, 4).fill({
      color: WOOD,
      alpha: 0.45 + e * 0.35,
    });
    totem.roundRect(at.x - w / 2, at.y - h * 0.85, w, h, 4).stroke({
      color: COL,
      width: 2,
      alpha: 0.5 + e * 0.45,
    });
    totem.circle(at.x, at.y - h * 0.85, w * 0.55).fill({ color: COL, alpha: 0.4 + e * 0.4 });
  });

  await tweens.to(0.15, (t) => {
    pad.alpha = 0.8 * (1 - t);
    totem.alpha = 1 - t * 0.35;
  });
  root.destroy({ children: true });
}

/** Импульс тотема по клеткам креста. */
export async function playGroveTotemPulseVfx(
  layer: Container,
  tweens: TweenManager,
  origin: Pt,
  cells: Pt[],
  onPulse?: () => void,
  screenShake?: (amp: number, dur: number) => void,
): Promise<void> {
  const root = new Container();
  root.eventMode = "none";
  layer.addChild(root);
  const glow = new Container();
  glow.blendMode = "add";
  glow.filters = [new BlurFilter({ strength: 1.6, quality: 2 })];
  root.addChild(glow);
  const crisp = new Graphics();
  root.addChild(crisp);

  const core = new Sprite(TEX.natureGlow());
  core.anchor.set(0.5);
  core.position.set(origin.x, origin.y);
  glow.addChild(core);

  let pulsed = false;
  await tweens.to(0.28, (t) => {
    const e = easeOutCubic(t);
    if (!pulsed && e >= 0.45) {
      pulsed = true;
      screenShake?.(4, 0.08);
      onPulse?.();
    }
    core.scale.set(0.3 + e * 0.7);
    core.alpha = 0.7 * (1 - e * 0.4);
    crisp.clear();
    for (let i = 0; i < cells.length; i++) {
      const p = cells[i]!;
      const local = Math.max(0, Math.min(1, e * 1.4 - i * 0.05));
      crisp.circle(p.x, p.y, 10 + local * 16).stroke({
        color: COL,
        width: 2.5,
        alpha: (1 - local) * 0.85,
      });
      crisp.circle(p.x, p.y, 4 + local * 6).fill({ color: HOT_LEAF, alpha: (1 - local) * 0.45 });
    }
  });

  root.destroy({ children: true });
}
