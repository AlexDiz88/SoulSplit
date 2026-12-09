import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "skew_breach",
  name: "Косой разрыв",
  aspectId: "arcane",
  status: "одобрено",
  icon: "skew_breach.png",
  hook: "зона: диагональный клин от клика 40/28/28 аркана; по цели с Печатью разрыва +25% урона",
  description:
    "Герой рвёт пространство по косой линии от выбранной точки. Разрыв бьёт арканом по якорю и двум соседним клеткам диагонали, сильнее режет отмеченных Печатью разрыва.",
  cooldown: 7,
  manaCost: 34,
  castTime: null,
  damage: 40,
  application: "зона",
  zoneLabel: "клик + диагональный клин из 3 клеток",
  effect: "урон",
  numbers: [
    "40 урона аркана в клетке клика",
    "по 28 урона аркана на двух клетках диагонали",
    "если на цели Печать разрыва: урон этой способности повышен на 25%",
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
      "`X` - клик, 40 урона аркана",
      "A - 28 урона, (dcol 0, drow -2)",
      "B - 28 урона, (dcol -1, drow +1)",
    ],
  },
  combat: {
    aspect: "arcane",
    glyph: "⟋",
    targetMode: "zone",
    range: "any",
    reach: 4,
    effects: {
      zoneSecondaryRatio: 28 / 40,
      riftSealDamageAmp: 0.25,
    },
  },
};

export default def;
