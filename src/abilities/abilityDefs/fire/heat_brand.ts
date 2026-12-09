import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "heat_brand",
  name: "Клеймо жара",
  aspectId: "fire",
  status: "одобрено",
  icon: "heat_brand.png",
  hook: "цель: без урона, клеймо 6 с: усиливает Срыв жара / Пепельное кольцо / Падение жара по цели",
  description:
    "На враге вспыхивает клеймо жара. Само по себе оно тихо, но следующие удары Огня по этой цели срываются сильнее.",
  cooldown: 5.5,
  manaCost: 18,
  castTime: null,
  damage: 0,
  application: "цель",
  zoneLabel: "нет",
  effect: "дебафф",
  numbers: [
    "без прямого урона",
    "метка Клеймо жара на 6 с",
    "усиливает Срыв жара, Пепельное кольцо и Падение жара по этой цели",
  ],
  extra: "На цели одно Клеймо жара. Повтор обновляет срок.",
  zone: null,
  combat: {
    aspect: "fire",
    glyph: "✷",
    targetMode: "enemy",
    range: "ranged",
    reach: 4,
    effects: { heatBrandDuration: 6 },
  },
};

export default def;
