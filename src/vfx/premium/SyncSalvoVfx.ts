import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type Pt = { x: number; y: number };

const STEEL = 0xa8b0bc;
const PULSE = 0xd0d8e4;

/** Премиум: сигнал синхронного залпа по устройствам. */
export async function playSyncSalvoVfx(
  layer: Container,
  tweens: TweenManager,
  origin: Pt,
  devices: Pt[],
  onPulse?: () => void,
  screenShake?: (amp: number, dur: number) => void,
): Promise<void> {
  const root = new Container();
  root.eventMode = "none";
  layer.addChild(root);
  const glow = new Container();
  glow.blendMode = "add";
  glow.filters = [new BlurFilter({ strength: 2, quality: 2 })];
  root.addChild(glow);
  const crisp = new Container();
  root.addChild(crisp);

  const hub = new Sprite(TEX.steelGlow());
  hub.anchor.set(0.5);
  hub.position.set(origin.x, origin.y);
  glow.addChild(hub);
  const links = new Graphics();
  crisp.addChild(links);
  const nodes = devices.map((p) => {
    const s = new Sprite(TEX.steelCore());
    s.anchor.set(0.5);
    s.position.set(p.x, p.y);
    s.alpha = 0;
    glow.addChild(s);
    return s;
  });

  await tweens.to(0.28, (t) => {
    hub.scale.set(0.35 + t * 0.7);
    hub.alpha = 0.5 + t * 0.4;
  });

  screenShake?.(7, 0.12);
  let pulsed = false;
  await tweens.to(0.55, (t) => {
    const e = easeOutCubic(t);
    if (!pulsed && e >= 0.35) {
      pulsed = true;
      onPulse?.();
    }
    links.clear();
    for (let i = 0; i < devices.length; i++) {
      const p = devices[i]!;
      const local = Math.max(0, Math.min(1, e * 1.4 - i * 0.05));
      links
        .moveTo(origin.x, origin.y)
        .lineTo(
          origin.x + (p.x - origin.x) * local,
          origin.y + (p.y - origin.y) * local,
        )
        .stroke({ color: PULSE, width: 2, alpha: 0.55 * (1 - e * 0.4) });
      nodes[i]!.alpha = local * 0.85;
      nodes[i]!.scale.set(0.12 + local * 0.2);
    }
    links.circle(origin.x, origin.y, 18 + e * 40).stroke({
      color: STEEL,
      width: 2.5,
      alpha: (1 - e) * 0.7,
    });
  });

  await tweens.to(0.2, (t) => {
    hub.alpha *= 1 - t;
    links.alpha = 1 - t;
    for (const n of nodes) n.alpha *= 1 - t;
  });
  root.destroy({ children: true });
}
