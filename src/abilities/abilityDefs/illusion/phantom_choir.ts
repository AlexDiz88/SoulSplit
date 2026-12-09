import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "phantom_choir",
  name: "Хор призраков",
  aspectId: "illusion",
  status: "одобрено",
  icon: "phantom_choir.png",
  hook: "каст 2.5 с, кд 14 с: 14 эфир всем + следующая автоатака каждого промах",
  description:
    "Герой вызывает хор ложных голосов. По полю проходит эфирный всплеск, и каждый враг на миг бьёт в пустой образ вместо цели.",
  cooldown: 14,
  manaCost: 48,
  castTime: 2.5,
  damage: 14,
  application: "все враги",
  zoneLabel: "нет",
  effect: "урон, дебафф",
  numbers: [
    "время каста 2.5 с",
    "14 урона эфиром каждому врагу на сетке",
    "следующая автоатака каждого поражённого врага промахивается (срывается после одной попытки)",
  ],
  zone: null,
  combat: {
    aspect: "illusion",
    glyph: "♫",
    targetMode: "all_enemies",
    range: "any",
    reach: 0,
    effects: { castTime: 2.5 },
  },
};

export default def;
