import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "twin_hearth",
  name: "Двойной очаг",
  aspectId: "fire",
  status: "одобрено",
  icon: "twin_hearth.png",
  hook: "зона: клик пустой, два очага через клетку слева и справа; по 34 огня сразу",
  description:
    "В двух точках рядом с пустым якорем вспыхивают парные очаги. Середина остаётся холодной, края рвут жаром.",
  cooldown: 7,
  manaCost: 30,
  castTime: null,
  damage: 34,
  application: "зона",
  zoneLabel: "клик без эффекта, два очага через клетку слева и справа",
  effect: "урон",
  numbers: [
    "34 урона огня на каждом очаге",
    "точка клика без урона",
  ],
  zone: {
    anchor: "клик",
    damage: "одинаковый",
    rows: [
      [".", ".", ".", "."],
      [".", "A", "+", "B"],
      [".", ".", ".", "."],
      [".", ".", ".", "."],
    ],
    notes: [
      "`+` - точка клика, без эффекта, (dcol 0, drow 0)",
      "A - 34 урона, (dcol -1, drow 0)",
      "B - 34 урона, (dcol +1, drow 0)",
    ],
  },
  combat: {
    aspect: "fire",
    glyph: "☍",
    targetMode: "zone",
    range: "any",
    reach: 4,
  },
};

export default def;
