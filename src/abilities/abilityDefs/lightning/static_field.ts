import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "static_field",
  name: "Статическое поле",
  aspectId: "lightning",
  status: "одобрено",
  icon: "static_field.png",
  hook: "зона: клик пустой, 4 угла; поле 4 с: 7 молнии/с на углах; при первом тике по врагу +1 шок",
  description:
    "Вокруг пустой точки вспыхивают четыре угла статики. Пока поле живёт, враги на углах получают урон; первый тик по каждому ещё вешает шок.",
  cooldown: 9,
  manaCost: 36,
  castTime: null,
  damage: 7,
  application: "зона",
  zoneLabel: "клик без эффекта, четыре угла, зона-поле",
  effect: "урон, дебафф, зона-поле",
  numbers: [
    "поле на 4 с на четырёх угловых клетках вокруг клика",
    "каждые 1 с: 7 урона молнии врагам на этих клетках",
    "первый тик урона по каждому врагу за время поля: 1 стак шока на 5 с",
  ],
  extra:
    "Клетка клика эффекта не получает. Повтор на якоре обновляет срок. шок: +15%/стак, до 3.",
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
      "`+` - клик без эффекта, (dcol 0, drow 0)",
      "A - поле 7/с: (dcol -1, drow -1), (+1, -1), (-1, +1), (+1, +1)",
    ],
  },
  combat: {
    aspect: "lightning",
    glyph: "▣",
    targetMode: "zone",
    range: "any",
    reach: 4,
    effects: {
      staticFieldDuration: 4,
      staticFieldDps: 7,
      shockDuration: 5,
      shockStacksAdd: 1,
      shockMaxStacks: 3,
      shockDamageAmpPerStack: 0.15,
    },
  },
};

export default def;
