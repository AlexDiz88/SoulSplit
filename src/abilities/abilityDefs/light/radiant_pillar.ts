import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "radiant_pillar",
  name: "Столб сияния",
  aspectId: "light",
  status: "одобрено",
  icon: "radiant_pillar.png",
  hook: "зона: столбец 3 клетки через клик; 26 света + ослепление -30% точности автоатак на 3 с",
  description:
    "С неба падает узкий столб сияния вдоль линии. Врагов на узоре жжёт свет и на миг лишает точности.",
  cooldown: 7.5,
  manaCost: 32,
  castTime: null,
  damage: 26,
  application: "зона",
  zoneLabel: "столбец из трёх клеток через клик",
  effect: "урон, дебафф",
  numbers: [
    "26 урона света на каждой клетке узора",
    "ослепление на 3 с: точность автоатак снижена на 30%",
  ],
  zone: {
    anchor: "клик",
    damage: "одинаковый",
    rows: [
      [".", ".", "A", "."],
      [".", ".", "X", "."],
      [".", ".", "A", "."],
      [".", ".", ".", "."],
    ],
    notes: [
      "X - клик, 26 урона и ослепление, (dcol 0, drow 0)",
      "A - то же: (dcol 0, drow -1), (dcol 0, drow +1)",
    ],
  },
  combat: {
    aspect: "light",
    glyph: "┃",
    targetMode: "zone",
    range: "any",
    reach: 4,
    effects: {
      blindDuration: 3,
      blindPotency: 0.3,
    },
  },
};

export default def;
