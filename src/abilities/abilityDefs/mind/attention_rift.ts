import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "attention_rift",
  name: "Раскол внимания",
  aspectId: "mind",
  status: "одобрено",
  icon: "attention_rift.png",
  hook: "зона: диагональ 3 клетки через клик; 18 разума + точность автоатак -35% на 4 с",
  description:
    "По диагонали герой рвёт нить внимания. Враги на линии получают лёгкий удар разума и чаще промахиваются автоатаками.",
  cooldown: 7,
  manaCost: 30,
  castTime: null,
  damage: 18,
  application: "зона",
  zoneLabel: "диагональ из трёх клеток через клик",
  effect: "урон, дебафф",
  numbers: [
    "18 урона разума на каждой клетке узора",
    "точность автоатак каждого поражённого врага снижена на 35% на 4 с",
  ],
  zone: {
    anchor: "клик",
    damage: "одинаковый",
    rows: [
      [".", "A", ".", "."],
      [".", ".", "X", "."],
      [".", ".", ".", "A"],
      [".", ".", ".", "."],
    ],
    notes: [
      "X - клик, 18 урона и ослепление точности, (dcol 0, drow 0)",
      "A - то же: (dcol -1, drow -1), (dcol +1, drow +1)",
    ],
  },
  combat: {
    aspect: "mind",
    glyph: "∕",
    targetMode: "zone",
    range: "any",
    reach: 4,
    effects: {
      blindDuration: 4,
      blindPotency: 0.35,
    },
  },
};

export default def;
