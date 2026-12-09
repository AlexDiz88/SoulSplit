import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "crimson_spray",
  name: "Багровый веер",
  aspectId: "blood",
  status: "одобрено",
  icon: "crimson_spray.png",
  hook: "клик + клин к герою: 38 в клике, 26 на двух боковых + кровотечение 8/с 3 с",
  description:
    "Рванув рукой к груди, герой швыряет две дуги крови в стороны от выбранной клетки и добивает центр основным потоком. Все задетые враги продолжают кровоточить.",
  cooldown: 7,
  manaCost: 32,
  damage: 38,
  application: "зона",
  zoneLabel: "клин от клика к герою",
  effect: "урон, дебафф",
  numbers: [
    "клетка клика: 38 урона крови",
    "две боковые клетки клина: по 26 урона крови",
    "кровотечение 8 урона крови в секунду на 3 с",
  ],
  zone: {
    anchor: "клик",
    damage: "разный",
    rows: [
      [".", ".", ".", "."],
      [".", ".", "X", "."],
      [".", "A", ".", "A"],
      [".", ".", ".", "."],
    ],
    notes: [
      "X - клик, 38 урона + кровотечение, (dcol 0, drow 0)",
      "A - 26 урона + кровотечение: (dcol -1, drow +1) и (dcol +1, drow +1) к герою",
    ],
  },
  combat: {
    aspect: "blood",
    glyph: "扇",
    targetMode: "zone",
    range: "any",
    reach: 4,
    effects: {
      zoneSecondaryRatio: 26 / 38,
      bleedPerSec: 8,
      bleedDuration: 3,
    },
  },
};

export default def;
