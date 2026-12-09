import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "black_terror",
  name: "Чёрный ужас",
  aspectId: "dark",
  status: "одобрено",
  icon: "black_terror.png",
  hook: "все враги: каст 2.5 с, кд 14 с: 14 тьмы всем + урон атаки всех врагов -30% на 4 с",
  description:
    "Герой выпускает волну чёрного ужаса. Враги на поле слабеют от страха и бьют заметно слабее.",
  cooldown: 14,
  manaCost: 55,
  castTime: 2.5,
  damage: 14,
  application: "все враги",
  zoneLabel: "нет",
  effect: "урон, дебафф",
  numbers: [
    "время каста 2.5 с",
    "14 урона тьмы каждому врагу",
    "урон атаки всех врагов снижен на 30% на 4 с",
  ],
  zone: null,
  combat: {
    aspect: "dark",
    glyph: "☠",
    targetMode: "all_enemies",
    range: "any",
    reach: 0,
    damageChannel: "magical",
    attackRange: "ranged",
    effects: {
      castTime: 2.5,
      atkDebuffDuration: 4,
      atkDebuffMult: 0.7,
    },
  },
};

export default def;
