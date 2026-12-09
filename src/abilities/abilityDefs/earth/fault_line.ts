import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "fault_line",
  name: "Линия разлома",
  aspectId: "earth",
  status: "одобрено",
  icon: "fault_line.png",
  hook: "клик + диагональный клин: 38 в клике, 28 на двух клетках клина + рыхлость 5 с",
  description:
    "Земля рассекается по диагонали от выбранной клетки. Враги на линии разлома получают удар, а грунт остаётся рыхлым: по ним сильнее бьют последующие удары Земли.",
  cooldown: 7,
  manaCost: 32,
  damage: 38,
  application: "зона",
  zoneLabel: "диагональный клин от клика",
  effect: "урон, дебафф",
  numbers: [
    "клетка клика: 38 урона земли",
    "две клетки клина дальше от героя: по 28 урона земли",
    "рыхлость на 5 с: способности Земли по цели на этих клетках +25% урона",
  ],
  zone: {
    anchor: "клик",
    damage: "разный",
    rows: [
      [".", ".", ".", "A"],
      [".", ".", "X", "."],
      [".", "B", ".", "."],
      [".", ".", ".", "."],
    ],
    notes: [
      "X - точка клика, 38 урона + рыхлость",
      "A - 28 урона + рыхлость, (dcol +1, drow -2)",
      "B - 28 урона + рыхлость, (dcol -1, drow -1)",
    ],
  },
  combat: {
    aspect: "earth",
    glyph: "╱",
    targetMode: "zone",
    range: "any",
    reach: 4,
    effects: {
      zoneSecondaryRatio: 28 / 38,
      friableDuration: 5,
      friableDamageAmp: 0.25,
    },
  },
};

export default def;
