import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "thunder_pillar",
  name: "Громовой столб",
  aspectId: "lightning",
  status: "одобрено",
  icon: "thunder_pillar.png",
  hook: "зона: столбец через клик 36/24/24/24 молнии + 1 стак шока на каждую цель",
  description:
    "Разряд встаёт столбом через выбранную клетку. Враги на линии получают удар молнии и шок.",
  cooldown: 7,
  manaCost: 34,
  castTime: null,
  damage: 36,
  application: "зона",
  zoneLabel: "столбец из 4 клеток через клик",
  effect: "урон, дебафф",
  numbers: [
    "36 урона молнии в точке клика",
    "по 24 урона молнии на трёх остальных клетках столбца",
    "1 стак шока на 5 с каждому поражённому",
  ],
  extra:
    "шок: +15% урона от способностей Молнии за стак, до 3; повтор добавляет стак и обновляет срок до 5 с",
  zone: {
    anchor: "клик",
    damage: "разный",
    rows: [
      [".", ".", "A", "."],
      [".", ".", "A", "."],
      [".", ".", "X", "."],
      [".", ".", "A", "."],
    ],
    notes: [
      "X - клик, 36 урона, (dcol 0, drow 0)",
      "A - 24 урона: (dcol 0, drow -2), (0, -1), (0, +1)",
    ],
  },
  combat: {
    aspect: "lightning",
    glyph: "║",
    targetMode: "zone",
    range: "any",
    reach: 4,
    effects: {
      zoneSecondaryRatio: 24 / 36,
      shockDuration: 5,
      shockStacksAdd: 1,
      shockMaxStacks: 3,
      shockDamageAmpPerStack: 0.15,
    },
  },
};

export default def;
