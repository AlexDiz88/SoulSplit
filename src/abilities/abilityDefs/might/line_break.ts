import type { AbilityCatalogDef } from "../types";
import { attackSpeedReduceToSlowPotency } from "../../attackSpeed";

const def: AbilityCatalogDef = {
  id: "line_break",
  name: "Раскол строя",
  aspectId: "might",
  status: "одобрено",
  icon: "line_break.png",
  hook: "зона: диагональ 3 клетки через клик; 32 физич. + скорость атаки -25% на 3 с",
  description:
    "Герой рвёт строй косым ударом по диагонали. Враги на линии получают урон и на миг бьют реже.",
  cooldown: 7,
  manaCost: 30,
  castTime: null,
  damage: 32,
  application: "зона",
  zoneLabel: "диагональ из трёх клеток через клик",
  effect: "урон, дебафф",
  numbers: [
    "32 физического урона на каждой клетке узора",
    "скорость атаки каждого поражённого врага снижена на 25% на 3 с",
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
      "X - клик, 32 урона и снижение скорости атаки, (dcol 0, drow 0)",
      "A - то же: (dcol -1, drow -1), (dcol +1, drow +1)",
    ],
  },
  combat: {
    aspect: "might",
    glyph: "⟋",
    targetMode: "zone",
    range: "any",
    reach: 4,
    damageChannel: "physical",
    attackRange: "melee",
    effects: {
      slowDuration: 3,
      slowPotency: attackSpeedReduceToSlowPotency(0.25),
    },
  },
};

export default def;
