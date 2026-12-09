import type { AbilityCatalogDef } from "../types";
import { attackSpeedReduceToSlowPotency } from "../../attackSpeed";

const def: AbilityCatalogDef = {
  id: "harrying",
  name: "Травля",
  aspectId: "beast",
  status: "одобрено",
  icon: "harrying.png",
  hook:
    "зона: углы вокруг пустого клика; через 1.5 с 24 физ + скорость атаки -25% на 3 с; по цели с меткой добычи +10",
  description:
    "Духи стаи сходятся по углам вокруг выбранной точки. Через миг они рвут добычу с четырёх сторон; уже помеченная жертва страдает сильнее.",
  cooldown: 8,
  manaCost: 32,
  castTime: null,
  damage: 24,
  application: "зона",
  zoneLabel: "клик без эффекта, удар по четырём углам вокруг через 1.5 с",
  effect: "урон, дебафф, зона-поле",
  numbers: [
    "через 1.5 с после применения: 24 физического урона на каждой из четырёх угловых клеток вокруг клика",
    "скорость атаки каждого поражённого врага снижена на 25% на 3 с",
    "если на цели есть метка добычи: +10 физического урона",
  ],
  extra:
    "Клетка клика эффекта не получает. Часть узора за краем поля просто не срабатывает.",
  zone: {
    anchor: "клик",
    damage: "одинаковый",
    rows: [
      [".", ".", ".", "."],
      [".", "A", ".", "A"],
      [".", ".", "+", "."],
      [".", "A", ".", "A"],
    ],
    notes: [
      "`+` - точка клика, без эффекта, (dcol 0, drow 0)",
      "A - через 1.5 с: 24 физ (+10 при метке добычи), (dcol -1, drow -1), (dcol +1, drow -1), (dcol -1, drow +1), (dcol +1, drow +1)",
    ],
  },
  combat: {
    aspect: "beast",
    glyph: "🐾",
    targetMode: "zone",
    range: "any",
    reach: 4,
    damageChannel: "physical",
    attackRange: "ranged",
    effects: {
      reactionDelay: 1.5,
      slowDuration: 3,
      slowPotency: attackSpeedReduceToSlowPotency(0.25),
      harryingPreyBonus: 10,
    },
  },
};

export default def;
