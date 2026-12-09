import type { AbilityCatalogDef } from "../types";
import { attackSpeedReduceToSlowPotency } from "../../attackSpeed";

const def: AbilityCatalogDef = {
  id: "salt_wedge",
  name: "Соляной клин",
  aspectId: "alchemy",
  status: "одобрено",
  icon: "salt_wedge.png",
  hook: "зона: диагональный клин 34/22/22 кислоты + скорость атаки -25% на 3 с",
  description:
    "Склянка соли лопается у якоря и режет диагональ кристаллической струёй. Соль жжёт и замедляет темп ударов.",
  cooldown: 7,
  manaCost: 34,
  castTime: null,
  damage: 34,
  application: "зона",
  zoneLabel: "клик + диагональный клин из 3 клеток",
  effect: "урон, дебафф",
  numbers: [
    "34 урона кислотой в клетке клика",
    "по 22 урона кислотой на двух клетках диагонали",
    "скорость атаки поражённых снижена на 25% на 3 с",
  ],
  zone: {
    anchor: "клик",
    damage: "разный",
    rows: [
      [".", ".", "A", "."],
      [".", ".", ".", "."],
      [".", ".", "X", "."],
      [".", "B", ".", "."],
    ],
    notes: [
      "`X` - клик, 34 урона кислотой + дебафф",
      "A - 22 урона + дебафф, (dcol 0, drow -2)",
      "B - 22 урона + дебафф, (dcol -1, drow +1)",
    ],
  },
  combat: {
    aspect: "alchemy",
    glyph: "🧂",
    targetMode: "zone",
    range: "any",
    reach: 4,
    effects: {
      zoneSecondaryRatio: 22 / 34,
      slowDuration: 3,
      slowPotency: attackSpeedReduceToSlowPotency(0.25),
    },
  },
};

export default def;
