import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "grove_totem",
  name: "Тотем рощи",
  aspectId: "nature",
  status: "одобрено",
  icon: "grove_totem.png",
  hook: "зона: тотем на клетке клика 6 с; каждые 1.5 с 12 природы на клике и 4 ортогоналях",
  description:
    "На выбранной клетке встаёт тотем рощи. Пока он стоит, он бьёт импульсами природы по своей клетке и соседям крестом.",
  cooldown: 11,
  manaCost: 40,
  castTime: null,
  damage: 12,
  application: "зона",
  zoneLabel: "тотем на клетке клика, импульсы по клику и ортогоналям",
  effect: "урон, призыв, зона-поле",
  numbers: [
    "тотем на клетке клика, 6 с",
    "каждые 1.5 с: 12 урона природы на клетке тотема и на четырёх ортогональных соседях",
    "на поле один Тотем рощи; повтор заменяет прежний",
  ],
  extra: "Это объект на сетке врагов, не слот призыва у героя.",
  zone: {
    anchor: "клик",
    damage: "одинаковый",
    rows: [
      [".", ".", "A", "."],
      [".", "A", "X", "A"],
      [".", ".", "A", "."],
      [".", ".", ".", "."],
    ],
    notes: [
      "X - клик, тотем и импульс 12 урона природы, (dcol 0, drow 0)",
      "A - импульс 12: (0, -1), (-1, 0), (+1, 0), (0, +1)",
    ],
  },
  combat: {
    aspect: "nature",
    glyph: "🪵",
    targetMode: "zone",
    range: "any",
    reach: 4,
    effects: {
      totemDuration: 6,
      totemInterval: 1.5,
    },
  },
};

export default def;
