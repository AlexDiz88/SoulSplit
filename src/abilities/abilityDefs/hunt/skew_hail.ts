import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "skew_hail",
  name: "Косой град",
  aspectId: "hunt",
  status: "одобрено",
  icon: "skew_hail.png",
  hook: "зона: диагональ 3 клетки через клик; 22 физ; по Метке охотника +8",
  description:
    "Три стрелы летят косой линией через выбранную точку. Град режет строй по диагонали.",
  cooldown: 7,
  manaCost: 30,
  castTime: null,
  damage: 22,
  application: "зона",
  zoneLabel: "диагональ из 3 клеток через клик",
  effect: "урон",
  numbers: [
    "22 физического урона на каждой клетке узора",
    "если на поражённом враге Метка охотника: дополнительно 8 физического урона (метка не снимается)",
  ],
  zone: {
    anchor: "клик",
    damage: "одинаковый",
    rows: [
      [".", ".", ".", "."],
      [".", "A", ".", "."],
      [".", ".", "X", "."],
      [".", ".", ".", "B"],
    ],
    notes: [
      "X - клик, полный эффект, (dcol 0, drow 0)",
      "A - эффект, (dcol -1, drow -1)",
      "B - эффект, (dcol +1, drow +1)",
    ],
  },
  combat: {
    aspect: "hunt",
    glyph: "〰",
    targetMode: "zone",
    range: "any",
    reach: 4,
    damageChannel: "physical",
    attackRange: "ranged",
    effects: { hunterMarkBonus: 8 },
  },
};

export default def;
