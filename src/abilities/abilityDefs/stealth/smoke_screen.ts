import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "smoke_screen",
  name: "Дымовая завеса",
  aspectId: "stealth",
  status: "черновик",
  icon: "smoke_screen.png",
  hook: "зона: клик пустой, кольцо 4 клеток; без урона, точность автоатак -35% на 4 с",
  description:
    "Вокруг пустой точки вспыхивает дымовая завеса. Враги на кольце хуже видят цель для автоатак.",
  cooldown: 8,
  manaCost: 32,
  castTime: null,
  damage: 0,
  application: "зона",
  zoneLabel: "клик без эффекта, ортогональное кольцо из 4 клеток",
  effect: "дебафф",
  numbers: [
    "без прямого урона",
    "точность автоатак каждого поражённого врага снижена на 35% на 4 с",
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
      "A - ослепление точности: (0, -1), (-1, 0), (+1, 0), (0, +1)",
    ],
  },
};

export default def;
