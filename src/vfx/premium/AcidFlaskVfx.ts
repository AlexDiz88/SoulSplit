import { BlurFilter, Container, Graphics, Sprite } from "pixi.js";
import type { TweenManager } from "../../util/tween";
import { easeOutCubic } from "../../util/tween";
import { TEX } from "../textures";

type Pt = { x: number; y: number };

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/** Премиум: кислотная склянка - заряд, полёт, разбитие стекла + кислота. */
export async function playAcidFlaskVfx(
  layer: Container,
  tweens: TweenManager,
  from: Pt,
  to: Pt,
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

  const charge = new Sprite(TEX.acidGlow());
  charge.anchor.set(0.5);
  charge.position.set(from.x, from.y);
  glow.addChild(charge);
  await tweens.to(0.22, (t) => {
    charge.scale.set(0.25 + t * 0.65);
    charge.alpha = 0.35 + t * 0.65;
  });

  const flask = new Container();
  crisp.addChild(flask);
  const flaskGlow = new Sprite(TEX.acidGlow());
  flaskGlow.anchor.set(0.5);
  glow.addChild(flaskGlow);
  const body = new Graphics();
  flask.addChild(body);
  const core = new Sprite(TEX.acidCore());
  core.anchor.set(0.5);
  flask.addChild(core);

  type Drop = { s: Sprite; life: number; max: number; vx: number; vy: number };
  const drops: Drop[] = [];
  const dist = Math.hypot(to.x - from.x, to.y - from.y);
  const dur = Math.max(0.18, dist / 820);

  await tweens.to(
    dur,
    (t) => {
      const x = lerp(from.x, to.x, t);
      const y = lerp(from.y, to.y, t) - Math.sin(Math.PI * t) * 22;
      const pulse = 1 + Math.sin(t * 26) * 0.07;
      flask.position.set(x, y);
      flask.rotation = t * 10;
      flaskGlow.position.set(x, y);
      flaskGlow.scale.set((0.5 + t * 0.25) * pulse);
      flaskGlow.alpha = 0.75;
      core.scale.set(0.42 * pulse);
      body.clear();
      body
        .roundRect(-7, -11, 14, 18, 3)
        .fill({ color: 0x9ccc55, alpha: 0.85 })
        .stroke({ color: 0xe8ffb0, width: 1.5, alpha: 0.9 });
      body.circle(0, -14, 4).fill({ color: 0xd8f080, alpha: 0.95 });
      charge.alpha = (1 - t) * 0.35;

      if (Math.random() < 0.7) {
        const s = new Sprite(TEX.acidCore());
        s.anchor.set(0.5);
        s.blendMode = "add";
        s.position.set(x + (Math.random() - 0.5) * 8, y + (Math.random() - 0.5) * 8);
        s.scale.set(0.12 + Math.random() * 0.16);
        crisp.addChild(s);
        drops.push({
          s,
          life: 0,
          max: 0.3 + Math.random() * 0.25,
          vx: (Math.random() - 0.5) * 50,
          vy: 15 + Math.random() * 35,
        });
      }
      const dt = 1 / 60;
      for (const d of drops) {
        d.life += dt;
        d.s.x += d.vx * dt;
        d.s.y += d.vy * dt;
        d.s.alpha = Math.max(0, 1 - d.life / d.max);
      }
    },
    { ease: (t) => t },
  );

  flask.destroy({ children: true });
  flaskGlow.destroy();
  charge.destroy();
  for (const d of drops) d.s.destroy();

  onImpact?.();
  screenShake?.(7, 0.12);

  const splash = new Graphics();
  crisp.addChild(splash);
  const shards: { g: Graphics; vx: number; vy: number; rot: number }[] = [];
  for (let i = 0; i < 16; i++) {
    const g = new Graphics();
    const ang = (Math.PI * 2 * i) / 16 + Math.random() * 0.25;
    const len = 7 + Math.random() * 12;
    g.moveTo(0, 0)
      .lineTo(Math.cos(ang) * len, Math.sin(ang) * len)
      .lineTo(Math.cos(ang + 0.22) * (len * 0.4), Math.sin(ang + 0.22) * (len * 0.4))
      .fill({ color: i % 2 ? 0xd8f090 : 0xffffff, alpha: 0.95 });
    g.position.set(to.x, to.y);
    crisp.addChild(g);
    shards.push({
      g,
      vx: Math.cos(ang) * (90 + Math.random() * 140),
      vy: Math.sin(ang) * (90 + Math.random() * 140),
      rot: (Math.random() - 0.5) * 10,
    });
  }

  const puddles: Sprite[] = [];
  for (let i = 0; i < 10; i++) {
    const s = new Sprite(TEX.acidGlow());
    s.anchor.set(0.5);
    s.blendMode = "add";
    s.position.set(to.x + (Math.random() - 0.5) * 36, to.y + (Math.random() - 0.5) * 28);
    s.scale.set(0.15);
    glow.addChild(s);
    puddles.push(s);
  }

  await tweens.to(0.55, (t) => {
    const e = easeOutCubic(t);
    splash.clear();
    splash.circle(to.x, to.y, 10 + e * 34).fill({ color: 0x8aaa55, alpha: (1 - e) * 0.45 });
    splash.circle(to.x, to.y, 6 + e * 22).stroke({ color: 0xe8ff90, width: 3 * (1 - e) + 1, alpha: 1 - e });
    for (const s of shards) {
      s.g.x = to.x + s.vx * e;
      s.g.y = to.y + s.vy * e + 50 * e * e;
      s.g.rotation = s.rot * e;
      s.g.alpha = 1 - e;
    }
    for (let i = 0; i < puddles.length; i++) {
      const p = puddles[i]!;
      p.scale.set(0.2 + e * (0.35 + (i % 3) * 0.08));
      p.alpha = (1 - e) * 0.85;
      p.y += e * 8;
    }
  });

  splash.destroy();
  for (const s of shards) s.g.destroy();
  for (const p of puddles) p.destroy();
  glow.filters = null;
  root.destroy({ children: true });
}
