import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "eclipse_wedge",
  name: "Клин затмения",
  aspectId: "dark",
  status: "одобрено",
  icon: "eclipse_wedge.png",
  hook: "зона: клин 3 клетки от клика вдаль; 28/18/18 тьмы; по Печати мрака +8",
  description:
    "Тьма рассекает строй клином. Остриё бьёт в точку клика, края клина режут слабее.",
  cooldown: 7,
  manaCost: 32,
  castTime: null,
  damage: 28,
  application: "зона",
  zoneLabel: "клин из 3 клеток: клик и две клетки вдаль по бокам",
  effect: "урон",
  numbers: [
    "28 урона тьмы на клетке клика",
    "18 урона тьмы на двух клетках клина вдаль",
    "если на поражённом враге Печать мрака: дополнительно 8 урона тьмы (печать не снимается)",
  ],
  zone: {
    anchor: "клик",
    damage: "разный",
    rows: [
      [".", ".", ".", "."],
      [".", "B", ".", "C"],
      [".", ".", "X", "."],
      [".", ".", ".", "."],
    ],
    notes: [
      "X - клик, 28 урона, (dcol 0, drow 0)",
      "B - 18 урона, (dcol -1, drow -1)",
      "C - 18 урона, (dcol +1, drow -1)",
    ],
  },
  combat: {
    aspect: "dark",
    glyph: "⟋",
    targetMode: "zone",
    range: "any",
    reach: 4,
    damageChannel: "magical",
    attackRange: "ranged",
    effects: {
      zoneSecondaryRatio: 18 / 28,
      eclipseWedgeSealBonus: 8,
    },
  },
};

export default def;
