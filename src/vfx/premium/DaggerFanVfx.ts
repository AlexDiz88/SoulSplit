import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type Pt = { x: number; y: number };
const STEALTH = 0x9b7bb8;
const STEALTH_LIGHT = 0xd4c0e8;

/** Премиум: веер кинжалов - вспышки слева и справа от якоря. */
export async function playDaggerFanVfx(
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
  glow.filters = [new BlurFilter({ strength: 2.3, quality: 2 })];
  root.addChild(glow);
  const crisp = new Container();
  root.addChild(crisp);

  const hinge = new Sprite(TEX.shadowGlow());
  hinge.anchor.set(0.5);
  hinge.position.set(anchor.x, anchor.y);
  hinge.tint = STEALTH;
  hinge.alpha = 0.35;
  glow.addChild(hinge);

  const blades: Sprite[] = [];
  for (const c of cells) {
    const s = new Sprite(TEX.shadowGlow());
    s.anchor.set(0.5);
    s.tint = STEALTH_LIGHT;
    s.position.set(c.x, c.y);
    s.scale.set(0.08);
    glow.addChild(s);
    blades.push(s);
  }

  const links = new Graphics();
  crisp.addChild(links);

  await tweens.to(0.24, (t) => {
    hinge.scale.set(0.2 + t * 0.35);
    links.clear();
    for (const c of cells) {
      links.moveTo(anchor.x, anchor.y).lineTo(c.x, c.y).stroke({
        color: STEALTH,
        width: 2,
        alpha: t * 0.55,
      });
    }
    for (const h of blades) {
      h.scale.set(0.1 + t * 0.22);
      h.alpha = 0.5 + t * 0.4;
    }
  });

  onImpact?.();
  screenShake?.(7, 0.12);

  const blast = new Graphics();
  crisp.addChild(blast);
  await tweens.to(0.52, (t) => {
    const e = easeOutCubic(t);
    hinge.alpha = 0.35 * (1 - e);
    links.clear();
    blast.clear();
    for (let i = 0; i < cells.length; i++) {
      const c = cells[i]!;
      blast.circle(c.x, c.y, cellSize * 0.28 * (0.55 + e * 0.5)).stroke({
        color: STEALTH_LIGHT,
        width: 3,
        alpha: (1 - e) * 0.9,
      });
      blast
        .moveTo(c.x - 14, c.y - 6)
        .lineTo(c.x + 14, c.y + 6)
        .stroke({ color: STEALTH, width: 2.2, alpha: (1 - e) * 0.85 });
      const h = blades[i]!;
      h.scale.set(0.32 * (1 - e * 0.35));
      h.alpha = (1 - e) * 0.9;
    }
  });

  hinge.destroy();
  links.destroy();
  blast.destroy();
  for (const h of blades) h.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
