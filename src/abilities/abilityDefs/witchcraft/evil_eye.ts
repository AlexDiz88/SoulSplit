import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "evil_eye",
  name: "Сглаз",
  aspectId: "witchcraft",
  status: "одобрено",
  icon: "evil_eye.png",
  hook: "цель: 38 порча + урон атаки цели снижен на 30% на 4 с",
  description:
    "Взгляд ведьмы вонзается в выбранного врага. Порча жжёт тело, а удары цели на миг теряют силу.",
  cooldown: 5,
  manaCost: 26,
  castTime: null,
  damage: 38,
  application: "цель",
  zoneLabel: "нет",
  effect: "урон, дебафф",
  numbers: [
    "38 урона порчей по выбранному врагу",
    "урон атаки цели снижен на 30% на 4 с",
  ],
  zone: null,
  combat: {
    aspect: "witchcraft",
    glyph: "👁",
    targetMode: "enemy",
    range: "ranged",
    reach: 4,
    effects: {
      atkDebuffDuration: 4,
      atkDebuffMult: 0.7,
    },
  },
};

export default def;
