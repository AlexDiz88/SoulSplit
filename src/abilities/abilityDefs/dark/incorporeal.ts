import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "incorporeal",
  name: "Бестелесность",
  aspectId: "dark",
  status: "черновик",
  icon: "incorporeal.png",
  hook: "на себя: входящий урон снижен на 35% на 5 с, без урона по врагам",
  description:
    "Тело героя на миг становится тенью. Удары проходят сквозь полупрозрачную плоть слабее.",
  cooldown: 12,
  manaCost: 36,
  castTime: null,
  damage: 0,
  application: "на себя",
  zoneLabel: "нет",
  effect: "бафф, защита",
  numbers: [
    "входящий урон снижен на 35% на 5 с",
    "без урона по врагам",
  ],
  zone: null,
};

export default def;
