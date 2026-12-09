import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "incorporeal",
  name: "Бестелесность",
  aspectId: "dark",
  status: "одобрено",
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
  combat: {
    aspect: "dark",
    glyph: "◌",
    targetMode: "ally",
    range: "any",
    reach: 0,
    effects: {
      damageTakenReduceDuration: 5,
      damageTakenReduceMult: 0.65,
    },
  },
};

export default def;
