import { Texture } from "pixi.js";

/** Кэш процедурных soft-glow текстур (радиальный градиент). */
const cache = new Map<string, Texture>();

function makeRadialCanvas(
  size: number,
  stops: { t: number; color: string }[],
): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d")!;
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  for (const s of stops) g.addColorStop(s.t, s.color);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return c;
}

export function glowTexture(key: string, size: number, stops: { t: number; color: string }[]): Texture {
  const id = `${key}_${size}`;
  let tex = cache.get(id);
  if (tex) return tex;
  tex = Texture.from(makeRadialCanvas(size, stops));
  cache.set(id, tex);
  return tex;
}

export const TEX = {
  iceGlow: () =>
    glowTexture("iceGlow", 128, [
      { t: 0, color: "rgba(230, 250, 255, 1)" },
      { t: 0.25, color: "rgba(140, 220, 255, 0.85)" },
      { t: 0.55, color: "rgba(80, 170, 230, 0.35)" },
      { t: 1, color: "rgba(40, 100, 180, 0)" },
    ]),
  iceCore: () =>
    glowTexture("iceCore", 64, [
      { t: 0, color: "rgba(255, 255, 255, 1)" },
      { t: 0.35, color: "rgba(200, 240, 255, 0.9)" },
      { t: 1, color: "rgba(120, 200, 255, 0)" },
    ]),
  fireGlow: () =>
    glowTexture("fireGlow", 128, [
      { t: 0, color: "rgba(255, 250, 220, 1)" },
      { t: 0.2, color: "rgba(255, 180, 60, 0.95)" },
      { t: 0.5, color: "rgba(255, 80, 20, 0.55)" },
      { t: 0.8, color: "rgba(180, 20, 0, 0.2)" },
      { t: 1, color: "rgba(40, 0, 0, 0)" },
    ]),
  fireCore: () =>
    glowTexture("fireCore", 64, [
      { t: 0, color: "rgba(255, 255, 255, 1)" },
      { t: 0.3, color: "rgba(255, 230, 140, 0.95)" },
      { t: 0.7, color: "rgba(255, 100, 30, 0.4)" },
      { t: 1, color: "rgba(255, 40, 0, 0)" },
    ]),
  ember: () =>
    glowTexture("ember", 32, [
      { t: 0, color: "rgba(255, 220, 120, 1)" },
      { t: 0.4, color: "rgba(255, 100, 30, 0.8)" },
      { t: 1, color: "rgba(80, 10, 0, 0)" },
    ]),
  smoke: () =>
    glowTexture("smoke", 96, [
      { t: 0, color: "rgba(40, 30, 28, 0.55)" },
      { t: 0.45, color: "rgba(30, 25, 22, 0.25)" },
      { t: 1, color: "rgba(10, 8, 8, 0)" },
    ]),
  frostMist: () =>
    glowTexture("frostMist", 96, [
      { t: 0, color: "rgba(200, 235, 255, 0.55)" },
      { t: 0.5, color: "rgba(140, 200, 240, 0.22)" },
      { t: 1, color: "rgba(80, 140, 200, 0)" },
    ]),
  metalGlow: () =>
    glowTexture("metalGlow", 128, [
      { t: 0, color: "rgba(255, 245, 210, 1)" },
      { t: 0.3, color: "rgba(220, 190, 130, 0.75)" },
      { t: 0.65, color: "rgba(140, 120, 80, 0.3)" },
      { t: 1, color: "rgba(60, 50, 30, 0)" },
    ]),
  bloodGlow: () =>
    glowTexture("bloodGlow", 96, [
      { t: 0, color: "rgba(255, 80, 90, 0.95)" },
      { t: 0.35, color: "rgba(180, 20, 40, 0.7)" },
      { t: 0.7, color: "rgba(90, 10, 20, 0.3)" },
      { t: 1, color: "rgba(30, 0, 5, 0)" },
    ]),
  shadowGlow: () =>
    glowTexture("shadowGlow", 128, [
      { t: 0, color: "rgba(180, 140, 220, 0.9)" },
      { t: 0.35, color: "rgba(90, 50, 130, 0.55)" },
      { t: 0.7, color: "rgba(30, 10, 50, 0.25)" },
      { t: 1, color: "rgba(0, 0, 0, 0)" },
    ]),
  goldGlow: () =>
    glowTexture("goldGlow", 128, [
      { t: 0, color: "rgba(255, 240, 180, 1)" },
      { t: 0.3, color: "rgba(255, 200, 80, 0.75)" },
      { t: 0.65, color: "rgba(180, 120, 40, 0.3)" },
      { t: 1, color: "rgba(80, 40, 10, 0)" },
    ]),
  acidGlow: () =>
    glowTexture("acidGlow", 128, [
      { t: 0, color: "rgba(230, 255, 160, 1)" },
      { t: 0.22, color: "rgba(160, 220, 70, 0.9)" },
      { t: 0.55, color: "rgba(90, 160, 40, 0.45)" },
      { t: 0.85, color: "rgba(40, 80, 20, 0.18)" },
      { t: 1, color: "rgba(10, 30, 5, 0)" },
    ]),
  acidCore: () =>
    glowTexture("acidCore", 64, [
      { t: 0, color: "rgba(255, 255, 220, 1)" },
      { t: 0.35, color: "rgba(200, 255, 120, 0.95)" },
      { t: 0.75, color: "rgba(120, 180, 40, 0.4)" },
      { t: 1, color: "rgba(60, 100, 20, 0)" },
    ]),
  mercuryGlow: () =>
    glowTexture("mercuryGlow", 128, [
      { t: 0, color: "rgba(245, 250, 255, 1)" },
      { t: 0.25, color: "rgba(190, 210, 220, 0.85)" },
      { t: 0.55, color: "rgba(120, 145, 160, 0.4)" },
      { t: 1, color: "rgba(40, 50, 60, 0)" },
    ]),
  resinGlow: () =>
    glowTexture("resinGlow", 96, [
      { t: 0, color: "rgba(90, 50, 20, 0.85)" },
      { t: 0.4, color: "rgba(60, 30, 10, 0.45)" },
      { t: 1, color: "rgba(20, 8, 0, 0)" },
    ]),
  arcaneGlow: () =>
    glowTexture("arcaneGlow", 128, [
      { t: 0, color: "rgba(255, 240, 255, 1)" },
      { t: 0.22, color: "rgba(220, 140, 240, 0.9)" },
      { t: 0.55, color: "rgba(160, 70, 210, 0.45)" },
      { t: 0.85, color: "rgba(80, 30, 120, 0.18)" },
      { t: 1, color: "rgba(20, 0, 40, 0)" },
    ]),
  arcaneCore: () =>
    glowTexture("arcaneCore", 64, [
      { t: 0, color: "rgba(255, 255, 255, 1)" },
      { t: 0.35, color: "rgba(240, 200, 255, 0.95)" },
      { t: 0.75, color: "rgba(180, 100, 230, 0.4)" },
      { t: 1, color: "rgba(100, 40, 160, 0)" },
    ]),
  airGlow: () =>
    glowTexture("airGlow", 128, [
      { t: 0, color: "rgba(255, 255, 255, 1)" },
      { t: 0.22, color: "rgba(200, 230, 245, 0.9)" },
      { t: 0.55, color: "rgba(140, 185, 210, 0.4)" },
      { t: 0.85, color: "rgba(80, 120, 150, 0.15)" },
      { t: 1, color: "rgba(30, 50, 70, 0)" },
    ]),
  airCore: () =>
    glowTexture("airCore", 64, [
      { t: 0, color: "rgba(255, 255, 255, 1)" },
      { t: 0.35, color: "rgba(220, 240, 255, 0.95)" },
      { t: 0.75, color: "rgba(150, 200, 220, 0.35)" },
      { t: 1, color: "rgba(80, 130, 160, 0)" },
    ]),
  earthGlow: () =>
    glowTexture("earthGlow", 128, [
      { t: 0, color: "rgba(255, 230, 180, 1)" },
      { t: 0.22, color: "rgba(200, 150, 80, 0.9)" },
      { t: 0.55, color: "rgba(140, 100, 50, 0.45)" },
      { t: 0.85, color: "rgba(70, 45, 20, 0.18)" },
      { t: 1, color: "rgba(20, 10, 0, 0)" },
    ]),
  earthCore: () =>
    glowTexture("earthCore", 64, [
      { t: 0, color: "rgba(255, 245, 210, 1)" },
      { t: 0.35, color: "rgba(220, 180, 110, 0.95)" },
      { t: 0.75, color: "rgba(150, 110, 55, 0.4)" },
      { t: 1, color: "rgba(80, 50, 20, 0)" },
    ]),
  illusionGlow: () =>
    glowTexture("illusionGlow", 128, [
      { t: 0, color: "rgba(232, 248, 255, 1)" },
      { t: 0.22, color: "rgba(160, 210, 235, 0.9)" },
      { t: 0.55, color: "rgba(120, 170, 210, 0.45)" },
      { t: 0.85, color: "rgba(80, 120, 160, 0.18)" },
      { t: 1, color: "rgba(20, 40, 60, 0)" },
    ]),
  illusionCore: () =>
    glowTexture("illusionCore", 64, [
      { t: 0, color: "rgba(255, 255, 255, 1)" },
      { t: 0.35, color: "rgba(210, 235, 255, 0.95)" },
      { t: 0.75, color: "rgba(150, 190, 230, 0.4)" },
      { t: 1, color: "rgba(80, 120, 170, 0)" },
    ]),
  steelGlow: () =>
    glowTexture("steelGlow", 128, [
      { t: 0, color: "rgba(245, 248, 255, 1)" },
      { t: 0.22, color: "rgba(180, 190, 205, 0.9)" },
      { t: 0.55, color: "rgba(130, 140, 155, 0.45)" },
      { t: 0.85, color: "rgba(70, 78, 90, 0.18)" },
      { t: 1, color: "rgba(20, 24, 30, 0)" },
    ]),
  steelCore: () =>
    glowTexture("steelCore", 64, [
      { t: 0, color: "rgba(255, 255, 255, 1)" },
      { t: 0.35, color: "rgba(210, 220, 235, 0.95)" },
      { t: 0.75, color: "rgba(150, 160, 180, 0.4)" },
      { t: 1, color: "rgba(80, 90, 110, 0)" },
    ]),
  lightningGlow: () =>
    glowTexture("lightningGlow", 128, [
      { t: 0, color: "rgba(255, 255, 245, 1)" },
      { t: 0.2, color: "rgba(239, 230, 200, 0.95)" },
      { t: 0.5, color: "rgba(210, 195, 140, 0.45)" },
      { t: 0.85, color: "rgba(150, 140, 90, 0.16)" },
      { t: 1, color: "rgba(60, 50, 20, 0)" },
    ]),
  lightningCore: () =>
    glowTexture("lightningCore", 64, [
      { t: 0, color: "rgba(255, 255, 255, 1)" },
      { t: 0.3, color: "rgba(239, 230, 200, 0.95)" },
      { t: 0.7, color: "rgba(200, 180, 110, 0.4)" },
      { t: 1, color: "rgba(100, 85, 40, 0)" },
    ]),
  necroGlow: () =>
    glowTexture("necroGlow", 128, [
      { t: 0, color: "rgba(220, 240, 200, 1)" },
      { t: 0.22, color: "rgba(138, 170, 120, 0.92)" },
      { t: 0.55, color: "rgba(90, 120, 70, 0.45)" },
      { t: 0.85, color: "rgba(40, 60, 30, 0.18)" },
      { t: 1, color: "rgba(10, 20, 8, 0)" },
    ]),
  necroCore: () =>
    glowTexture("necroCore", 64, [
      { t: 0, color: "rgba(255, 255, 240, 1)" },
      { t: 0.35, color: "rgba(200, 230, 170, 0.95)" },
      { t: 0.75, color: "rgba(120, 160, 90, 0.4)" },
      { t: 1, color: "rgba(50, 80, 40, 0)" },
    ]),
  witchcraftGlow: () =>
    glowTexture("witchcraftGlow", 128, [
      { t: 0, color: "rgba(245, 230, 255, 1)" },
      { t: 0.22, color: "rgba(180, 130, 220, 0.92)" },
      { t: 0.55, color: "rgba(140, 80, 200, 0.45)" },
      { t: 0.85, color: "rgba(90, 40, 140, 0.18)" },
      { t: 1, color: "rgba(30, 10, 50, 0)" },
    ]),
  witchcraftCore: () =>
    glowTexture("witchcraftCore", 64, [
      { t: 0, color: "rgba(255, 255, 255, 1)" },
      { t: 0.35, color: "rgba(220, 180, 255, 0.95)" },
      { t: 0.75, color: "rgba(165, 100, 220, 0.4)" },
      { t: 1, color: "rgba(100, 50, 160, 0)" },
    ]),
  natureGlow: () =>
    glowTexture("natureGlow", 128, [
      { t: 0, color: "rgba(220, 255, 200, 1)" },
      { t: 0.22, color: "rgba(106, 170, 98, 0.92)" },
      { t: 0.55, color: "rgba(70, 130, 65, 0.45)" },
      { t: 0.85, color: "rgba(35, 70, 30, 0.18)" },
      { t: 1, color: "rgba(10, 25, 8, 0)" },
    ]),
  natureCore: () =>
    glowTexture("natureCore", 64, [
      { t: 0, color: "rgba(255, 255, 240, 1)" },
      { t: 0.35, color: "rgba(180, 230, 160, 0.95)" },
      { t: 0.75, color: "rgba(100, 170, 90, 0.4)" },
      { t: 1, color: "rgba(40, 80, 35, 0)" },
    ]),
  lightGlow: () =>
    glowTexture("lightGlow", 128, [
      { t: 0, color: "rgba(255, 252, 235, 1)" },
      { t: 0.2, color: "rgba(240, 226, 176, 0.95)" },
      { t: 0.5, color: "rgba(220, 200, 140, 0.45)" },
      { t: 0.85, color: "rgba(160, 140, 80, 0.16)" },
      { t: 1, color: "rgba(60, 50, 20, 0)" },
    ]),
  lightCore: () =>
    glowTexture("lightCore", 64, [
      { t: 0, color: "rgba(255, 255, 255, 1)" },
      { t: 0.3, color: "rgba(250, 240, 210, 0.95)" },
      { t: 0.7, color: "rgba(230, 210, 150, 0.4)" },
      { t: 1, color: "rgba(120, 100, 50, 0)" },
    ]),
  darkGlow: () =>
    glowTexture("darkGlow", 128, [
      { t: 0, color: "rgba(236, 226, 255, 1)" },
      { t: 0.22, color: "rgba(138, 116, 176, 0.92)" },
      { t: 0.55, color: "rgba(90, 70, 130, 0.45)" },
      { t: 0.85, color: "rgba(45, 30, 70, 0.18)" },
      { t: 1, color: "rgba(12, 8, 24, 0)" },
    ]),
  darkCore: () =>
    glowTexture("darkCore", 64, [
      { t: 0, color: "rgba(255, 255, 255, 1)" },
      { t: 0.35, color: "rgba(200, 180, 230, 0.95)" },
      { t: 0.75, color: "rgba(138, 116, 176, 0.4)" },
      { t: 1, color: "rgba(70, 50, 110, 0)" },
    ]),
  huntGlow: () =>
    glowTexture("huntGlow", 128, [
      { t: 0, color: "rgba(240, 250, 210, 1)" },
      { t: 0.22, color: "rgba(180, 210, 120, 0.92)" },
      { t: 0.55, color: "rgba(130, 165, 80, 0.45)" },
      { t: 0.85, color: "rgba(70, 95, 40, 0.18)" },
      { t: 1, color: "rgba(20, 30, 10, 0)" },
    ]),
  huntCore: () =>
    glowTexture("huntCore", 64, [
      { t: 0, color: "rgba(255, 255, 240, 1)" },
      { t: 0.35, color: "rgba(210, 235, 160, 0.95)" },
      { t: 0.75, color: "rgba(150, 185, 90, 0.4)" },
      { t: 1, color: "rgba(80, 110, 45, 0)" },
    ]),
  mindGlow: () =>
    glowTexture("mindGlow", 128, [
      { t: 0, color: "rgba(255, 240, 250, 1)" },
      { t: 0.22, color: "rgba(224, 160, 196, 0.92)" },
      { t: 0.55, color: "rgba(190, 110, 160, 0.45)" },
      { t: 0.85, color: "rgba(120, 60, 100, 0.18)" },
      { t: 1, color: "rgba(40, 10, 30, 0)" },
    ]),
  mindCore: () =>
    glowTexture("mindCore", 64, [
      { t: 0, color: "rgba(255, 255, 255, 1)" },
      { t: 0.35, color: "rgba(245, 200, 230, 0.95)" },
      { t: 0.75, color: "rgba(200, 120, 170, 0.4)" },
      { t: 1, color: "rgba(120, 50, 100, 0)" },
    ]),
};
