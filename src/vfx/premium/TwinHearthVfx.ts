import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type Pt = { x: number; y: number };
const FIRE = 0xff7a3d;

/** Премиум: двойной очаг - вспышки слева и справа от якоря. */
export async function playTwinHearthVfx(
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

  const hinge = new Sprite(TEX.fireGlow());
  hinge.anchor.set(0.5);
  hinge.position.set(anchor.x, anchor.y);
  hinge.tint = 0xa05030;
  hinge.alpha = 0.35;
  glow.addChild(hinge);

  const hearths: Sprite[] = [];
  for (const c of cells) {
    const s = new Sprite(TEX.fireCore());
    s.anchor.set(0.5);
    s.tint = FIRE;
    s.position.set(c.x, c.y);
    s.scale.set(0.08);
    glow.addChild(s);
    hearths.push(s);
  }

  const links = new Graphics();
  crisp.addChild(links);

  await tweens.to(0.25, (t) => {
    hinge.scale.set(0.2 + t * 0.35);
    links.clear();
    for (const c of cells) {
      links.moveTo(anchor.x, anchor.y).lineTo(c.x, c.y).stroke({
        color: FIRE,
        width: 2,
        alpha: t * 0.55,
      });
    }
    for (const h of hearths) {
      h.scale.set(0.1 + t * 0.2);
      h.alpha = 0.5 + t * 0.4;
    }
  });

  onImpact?.();
  screenShake?.(7, 0.12);

  const blast = new Graphics();
  crisp.addChild(blast);
  await tweens.to(0.55, (t) => {
    const e = easeOutCubic(t);
    hinge.alpha = 0.35 * (1 - e);
    links.clear();
    blast.clear();
    for (let i = 0; i < cells.length; i++) {
      const c = cells[i]!;
      blast.circle(c.x, c.y, cellSize * 0.28 * (0.55 + e * 0.5)).stroke({
        color: FIRE,
        width: 3,
        alpha: (1 - e) * 0.9,
      });
      blast.circle(c.x, c.y, cellSize * 0.12).fill({ color: 0xffc090, alpha: (1 - e) * 0.4 });
      hearths[i]!.scale.set(0.35 * (1 - e * 0.35));
      hearths[i]!.alpha = 0.85 * (1 - e);
      hearths[i]!.rotation = t * 4 + i;
    }
  });

  hinge.destroy();
  links.destroy();
  blast.destroy();
  for (const h of hearths) h.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
