import type { AbilityCatalogDef } from "../types";
import { attackSpeedReduceToSlowPotency } from "../../attackSpeed";

const def: AbilityCatalogDef = {
  id: "briar_growth",
  name: "Колючая поросль",
  aspectId: "nature",
  status: "одобрено",
  icon: "briar_growth.png",
  hook: "зона: клик пустой, шахматный узор 4 клеток; поле 6 природы/с на 4 с + скорость атаки -25% на 3 с",
  description:
    "Вокруг пустой точки всходит колючая поросль через клетку. Враги на поросли точатся ядом природы и бьют реже.",
  cooldown: 8,
  manaCost: 36,
  castTime: null,
  damage: 0,
  application: "зона",
  zoneLabel: "клик без эффекта, шахматный узор из 4 клеток, поле на клетках",
  effect: "урон, дебафф, зона-поле",
  numbers: [
    "на клетках узора поле 4 с: 6 урона природы в секунду",
    "скорость атаки каждого врага, попавшего под поле, снижена на 25% на 3 с",
    "точка клика без эффекта",
  ],
  extra: "Повтор по тем же клеткам обновляет срок поля.",
  zone: {
    anchor: "клик",
    damage: "одинаковый",
    rows: [
      ["A", ".", "A", "."],
      [".", "+", ".", "A"],
      ["A", ".", ".", "."],
      [".", ".", ".", "."],
    ],
    notes: [
      "`+` - точка клика, без эффекта, (dcol 0, drow 0)",
      "A - поле: (dcol -1, drow -1), (+1, -1), (+2, 0), (-1, +1)",
    ],
  },
  combat: {
    aspect: "nature",
    glyph: "🪴",
    targetMode: "zone",
    range: "any",
    reach: 4,
    effects: {
      briarGrowthDuration: 4,
      briarGrowthDps: 6,
      slowDuration: 3,
      slowPotency: attackSpeedReduceToSlowPotency(0.25),
    },
  },
};

export default def;
