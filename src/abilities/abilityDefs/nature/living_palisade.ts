import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "living_palisade",
  name: "Живой частокол",
  aspectId: "nature",
  status: "одобрено",
  icon: "living_palisade.png",
  hook: "зона: столбец 3 клетки через клик; без урона, удержание на клетке 2.2 с",
  description:
    "Из земли рвётся живой частокол вдоль линии. Враги на узоре удерживаются на своих клетках, прямого урона нет.",
  cooldown: 9,
  manaCost: 32,
  castTime: null,
  damage: 0,
  application: "зона",
  zoneLabel: "столбец из трёх клеток через клик, только удержание",
  effect: "контроль, зона-поле",
  numbers: [
    "без прямого урона",
    "удержание на клетке 2.2 с у каждого поражённого врага",
    "каст врага не блокирует, перемещение блокирует",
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
      "X - клик, удержание 2.2 с, (dcol 0, drow 0)",
      "A - удержание 2.2 с: (dcol 0, drow -1), (dcol 0, drow +1)",
    ],
  },
  combat: {
    aspect: "nature",
    glyph: "🌿",
    targetMode: "zone",
    range: "any",
    reach: 4,
    effects: { rootDuration: 2.2 },
  },
};

export default def;
