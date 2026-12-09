import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "frost_brand",
  name: "Клеймо стужи",
  aspectId: "ice",
  status: "одобрено",
  icon: "frost_brand.png",
  hook: "цель: без урона, клеймо 6 с: усиливает Ледяной осколок / Морозный венец по цели",
  description:
    "На выбранном враге вспыхивает клеймо стужи. Само по себе оно тихо, но следующие удары Льда по этой цели срываются сильнее.",
  cooldown: 5.5,
  manaCost: 18,
  castTime: null,
  damage: 0,
  application: "цель",
  zoneLabel: "нет",
  effect: "дебафф",
  numbers: [
    "без прямого урона",
    "метка Клеймо стужи на 6 с",
    "усиливает Ледяной осколок и Морозный венец по этой цели",
  ],
  extra: "На цели одно Клеймо стужи. Повтор обновляет срок.",
  zone: null,
  combat: {
    aspect: "ice",
    glyph: "❄",
    targetMode: "enemy",
    range: "ranged",
    reach: 4,
    effects: { frostBrandDuration: 6 },
  },
};

export default def;
