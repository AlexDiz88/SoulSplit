import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "acid_wedge",
  name: "Кислотный клин",
  aspectId: "alchemy",
  status: "черновик",
  icon: "acid_wedge.png",
  hook: "зона: диагональный клин от клика 38/26/26 кислоты",
  description:
    "Склянка лопается у якоря и выбрасывает клин едкой струи по диагонали. Ближняя точка жжёт сильнее, края - слабее.",
  cooldown: 7,
  manaCost: 34,
  castTime: null,
  damage: 38,
  application: "зона",
  zoneLabel: "клик + диагональный клин из 3 клеток",
  effect: "урон",
  numbers: [
    "38 урона кислотой в клетке клика",
    "по 26 урона кислотой на двух клетках диагонали",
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
      "`X` - клик, 38 урона кислотой",
      "A - 26 урона, (dcol 0, drow -2)",
      "B - 26 урона, (dcol -1, drow +1)",
    ],
  },
};

export default def;
