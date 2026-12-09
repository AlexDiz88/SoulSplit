import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "oblivion_field",
  name: "Поле забытья",
  aspectId: "mind",
  status: "одобрено",
  icon: "oblivion_field.png",
  hook: "зона: клик пустой, шахматный узор 4 клеток; поле 5 с: молчание, пока враг на клетке",
  description:
    "Через клетку от якоря ложится поле забытья. Пока враг стоит на поросли мысли, он не может применять способности.",
  cooldown: 9,
  manaCost: 36,
  castTime: null,
  damage: 0,
  application: "зона",
  zoneLabel: "клик без эффекта, шахматный узор из 4 клеток, поле молчания",
  effect: "контроль, зона-поле",
  numbers: [
    "без прямого урона",
    "на клетках узора поле 5 с: враг на клетке под молчанием (не применяет способности)",
    "выйдя с клетки, цель сразу снова может кастовать",
    "точка клика без эффекта",
  ],
  extra: "Повтор по тем же клеткам обновляет срок поля.",
  zone: {
    anchor: "клик",
    damage: "одинаковый",
    rows: [
      ["A", ".", "A", "."],
      [".", "+", ".", "A"],
      ["A", ".", ".", "."],
      [".", ".", ".", "."],
    ],
    notes: [
      "`+` - точка клика, без эффекта, (dcol 0, drow 0)",
      "A - поле молчания: (dcol -1, drow -1), (+1, -1), (+2, 0), (-1, +1)",
    ],
  },
  combat: {
    aspect: "mind",
    glyph: "▦",
    targetMode: "zone",
    range: "any",
    reach: 4,
    effects: { oblivionFieldDuration: 5 },
  },
};

export default def;
