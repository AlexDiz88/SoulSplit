import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "hunter_mark",
  name: "Метка охотника",
  aspectId: "hunt",
  status: "одобрено",
  icon: "hunter_mark.png",
  hook: "цель: без урона, метка 6 с: усиливает Срыв добычи / Косой град / Тихую петлю по цели",
  description:
    "Герой метит выбранного врага знаком охоты. Пока метка жива, следующие приёмы Охоты по этой цели бьют сильнее.",
  cooldown: 6,
  manaCost: 18,
  castTime: null,
  damage: 0,
  application: "цель",
  zoneLabel: "нет",
  effect: "дебафф",
  numbers: [
    "без прямого урона",
    "метка охотника 6 с на выбранном враге",
    "Срыв добычи, Косой град и Тихая петля по цели с меткой получают усиление (см. их Числа)",
  ],
  extra: "Повторная метка на той же цели обновляет срок. На цели одна метка охотника.",
  zone: null,
  combat: {
    aspect: "hunt",
    glyph: "✶",
    targetMode: "enemy",
    range: "ranged",
    reach: 4,
    effects: { hunterMarkDuration: 6 },
  },
};

export default def;
