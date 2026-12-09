import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "plague_band",
  name: "Чумная полоса",
  aspectId: "witchcraft",
  status: "одобрено",
  icon: "plague_band.png",
  hook: "зона: ряд из 3 30/20/20 порчи + порча 6/с на 3 с; по Гнилой печати +10",
  description:
    "По выбранной линии стелется чумная полоса. Враги в ней начинают гнить; носитель Гнилой печати страдает сильнее.",
  cooldown: 7.5,
  manaCost: 34,
  castTime: null,
  damage: 30,
  application: "зона",
  zoneLabel: "горизонтальный ряд из 3 клеток через клик",
  effect: "урон, дебафф",
  numbers: [
    "30 урона порчей в точке клика",
    "по 20 урона порчей на двух соседних клетках ряда",
    "порча 6 урона в секунду в течение 3 с каждому поражённому (DoT Колдовства, слот школы)",
    "если на цели Гнилая печать: дополнительно 10 урона порчей (метка не снимается)",
  ],
  zone: {
    anchor: "клик",
    damage: "разный",
    rows: [
      [".", ".", ".", "."],
      [".", ".", ".", "."],
      [".", "A", "X", "B"],
      [".", ".", ".", "."],
    ],
    notes: [
      "X - точка клика, 30 урона порчей (+10 при Гнилой печати)",
      "A - 20 урона порчей (+10 при печати), (dcol -1, drow 0)",
      "B - 20 урона порчей (+10 при печати), (dcol +1, drow 0)",
    ],
  },
  combat: {
    aspect: "witchcraft",
    glyph: "═",
    targetMode: "zone",
    range: "any",
    reach: 4,
    effects: {
      zoneSecondaryRatio: 20 / 30,
      blightPerSec: 6,
      blightDuration: 3,
      rotSealBonus: 10,
    },
  },
};

export default def;
