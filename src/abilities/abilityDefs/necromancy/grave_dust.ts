import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "grave_dust",
  name: "Погребальная пыль",
  aspectId: "necromancy",
  status: "одобрено",
  icon: "grave_dust.png",
  hook:
    "клик пустой, шахматный узор: разложение 8/с на 4 с на четырёх клетках вокруг",
  description:
    "Рассеивает могильную пыль вокруг отмеченной клетки. Сама точка пуста, но соседние клетки через одну вздымаются серым туманом: враги там гниют изнутри.",
  cooldown: 7,
  manaCost: 34,
  castTime: null,
  damage: 0,
  application: "зона",
  zoneLabel: "клик пустой, разложение на четырёх клетках шахматным узором",
  effect: "дебафф, зона-поле",
  numbers: ["каждая клетка узора: разложение 8 в секунду, 4 с"],
  zone: {
    anchor: "клик",
    damage: "одинаковый",
    rows: [
      [".", ".", ".", "."],
      [".", "A", ".", "A"],
      [".", ".", "+", "."],
      [".", "A", ".", "A"],
    ],
    notes: [
      "`+` - точка клика, без эффекта",
      "A - разложение 8/с на 4 с, (dcol -1, drow -1)",
      "A - разложение 8/с на 4 с, (dcol +1, drow -1)",
      "A - разложение 8/с на 4 с, (dcol -1, drow +1)",
      "A - разложение 8/с на 4 с, (dcol +1, drow +1)",
    ],
  },
  combat: {
    aspect: "necromancy",
    glyph: "✧",
    targetMode: "zone",
    range: "any",
    reach: 4,
    effects: { decayPerSec: 8, decayDuration: 4 },
  },
};

export default def;
