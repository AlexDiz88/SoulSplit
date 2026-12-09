import type { AbilityCatalogDef } from "../types";
import { attackSpeedReduceToSlowPotency } from "../../attackSpeed";

const def: AbilityCatalogDef = {
  id: "skew_hex",
  name: "Косое проклятие",
  aspectId: "witchcraft",
  status: "одобрено",
  icon: "skew_hex.png",
  hook: "зона: диагональный клин от клика 36/24/24 порчи + скорость атаки -25% на 3 с",
  description:
    "Проклятие режет поле наискось. Враги на линии клина чувствуют, как удары становятся вялыми.",
  cooldown: 7,
  manaCost: 34,
  castTime: null,
  damage: 36,
  application: "зона",
  zoneLabel: "диагональный клин от клика",
  effect: "урон, дебафф",
  numbers: [
    "36 урона порчей в точке клика",
    "по 24 урона порчей на двух клетках клина",
    "скорость атаки каждого поражённого врага снижена на 25% на 3 с",
  ],
  zone: {
    anchor: "клик",
    damage: "разный",
    rows: [
      [".", ".", ".", "A"],
      [".", ".", "X", "."],
      [".", "B", ".", "."],
      [".", ".", ".", "."],
    ],
    notes: [
      "X - точка клика, 36 урона порчей",
      "A - 24 урона порчей, (dcol +1, drow -1)",
      "B - 24 урона порчей, (dcol -1, drow +1)",
    ],
  },
  combat: {
    aspect: "witchcraft",
    glyph: "⟋",
    targetMode: "zone",
    range: "any",
    reach: 4,
    effects: {
      zoneSecondaryRatio: 24 / 36,
      slowDuration: 3,
      slowPotency: attackSpeedReduceToSlowPotency(0.25),
    },
  },
};

export default def;
