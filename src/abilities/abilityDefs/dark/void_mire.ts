import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "void_mire",
  name: "Трясина пустоты",
  aspectId: "dark",
  status: "одобрено",
  icon: "void_mire.png",
  hook: "зона: столбец 3 клетки через клик; через 1.5 с 22 тьмы + обездвиживание 1.2 с; по печати +8",
  description:
    "Под столбцом врагов проседает трясина пустоты. Через миг тень сжимает ноги и держит добычу на месте.",
  cooldown: 9,
  manaCost: 34,
  castTime: null,
  damage: 22,
  application: "зона",
  zoneLabel: "столбец из 3 клеток через клик; срыв через 1.5 с",
  effect: "урон, контроль, зона-поле",
  numbers: [
    "через 1.5 с после применения: 22 урона тьмы на клетках столбца",
    "обездвиживание на месте 1.2 с у поражённых врагов",
    "если на поражённом враге Печать мрака: дополнительно 8 урона тьмы (печать не снимается)",
  ],
  extra: "Узор за краем поля игнорируется.",
  zone: {
    anchor: "клик",
    damage: "одинаковый",
    rows: [
      [".", ".", ".", "."],
      [".", ".", "A", "."],
      [".", ".", "X", "."],
      [".", ".", "A", "."],
    ],
    notes: [
      "X - клик, срыв через 1.5 с, (dcol 0, drow 0)",
      "A - срыв через 1.5 с, (dcol 0, drow -1) и (dcol 0, drow +1)",
    ],
  },
  combat: {
    aspect: "dark",
    glyph: "▤",
    targetMode: "zone",
    range: "any",
    reach: 4,
    damageChannel: "magical",
    attackRange: "ranged",
    effects: {
      reactionDelay: 1.5,
      rootDuration: 1.2,
      voidMireSealBonus: 8,
    },
  },
};

export default def;
