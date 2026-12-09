import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "stone_stance",
  name: "Каменная стойка",
  aspectId: "earth",
  status: "черновик",
  icon: "stone_stance.png",
  hook: "на себя 6 с: урон атаки +30%, скорость атаки -25% (tradeoff)",
  description:
    "Герой тяжелеет, как глыба: каждый удар становится увесистее, но темп взмахов падает.",
  cooldown: 12,
  manaCost: 28,
  castTime: null,
  damage: 0,
  application: "на себя",
  zoneLabel: "нет",
  effect: "бафф",
  numbers: [
    "урон атаки повышен на 30% на 6 с",
    "скорость атаки снижена на 25% на 6 с",
  ],
};

export default def;
