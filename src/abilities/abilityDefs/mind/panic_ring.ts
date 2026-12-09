import type { AbilityCatalogDef } from "../types";
import { attackSpeedReduceToSlowPotency } from "../../definitions";

const def: AbilityCatalogDef = {
  id: "panic_ring",
  name: "Кольцо паники",
  aspectId: "mind",
  status: "одобрено",
  icon: "panic_ring.png",
  hook: "зона: клик пустой, кольцо 4 клеток; без урона, страх 2.5 с (не атакует героя) + скорость атаки -25% на 3 с",
  description:
    "Вокруг пустой точки вспыхивает кольцо паники. Враги на кольце боятся героя и бьют реже.",
  cooldown: 8,
  manaCost: 34,
  castTime: null,
  damage: 0,
  application: "зона",
  zoneLabel: "клик без эффекта, ортогональное кольцо из 4 клеток",
  effect: "контроль, дебафф",
  numbers: [
    "без прямого урона",
    "страх 2.5 с: поражённый враг не атакует героя",
    "скорость атаки каждого поражённого врага снижена на 25% на 3 с",
  ],
  zone: {
    anchor: "клик",
    damage: "одинаковый",
    rows: [
      [".", ".", "A", "."],
      [".", "A", "+", "A"],
      [".", ".", "A", "."],
      [".", ".", ".", "."],
    ],
    notes: [
      "`+` - точка клика, без эффекта, (dcol 0, drow 0)",
      "A - страх и замедление атаки: (0, -1), (-1, 0), (+1, 0), (0, +1)",
    ],
  },
  combat: {
    aspect: "mind",
    glyph: "◯",
    targetMode: "zone",
    range: "any",
    reach: 4,
    effects: {
      fearDuration: 2.5,
      slowDuration: 3,
      slowPotency: attackSpeedReduceToSlowPotency(0.25),
    },
  },
};

export default def;
