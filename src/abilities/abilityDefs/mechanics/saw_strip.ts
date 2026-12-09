import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "saw_strip",
  name: "Пильная полоса",
  aspectId: "mechanics",
  status: "одобрено",
  icon: "saw_strip.png",
  hook: "зона: ряд из 3 через клик - поле 4 с: 7 механика/с на каждой клетке полосы",
  description:
    "По выбранной линии выезжает пильная полоса. Пока она крутится, враги на клетках режутся сталью.",
  cooldown: 9,
  manaCost: 36,
  castTime: null,
  damage: 7,
  application: "зона",
  zoneLabel: "горизонтальный ряд из 3 клеток через клик, зона-поле",
  effect: "урон, зона-поле",
  numbers: [
    "поле на 4 с на клетке клика и двух соседях по горизонтали",
    "каждые 1 с: 7 урона механикой каждому врагу на клетках полосы",
    "повтор на том же узоре обновляет срок поля",
  ],
  zone: {
    anchor: "клик",
    damage: "одинаковый",
    rows: [
      [".", ".", ".", "."],
      [".", ".", ".", "."],
      [".", "A", "X", "B"],
      [".", ".", ".", "."],
    ],
    notes: [
      "X - клик, поле 7/с, (dcol 0, drow 0)",
      "A - поле 7/с, (dcol -1, drow 0)",
      "B - поле 7/с, (dcol +1, drow 0)",
    ],
  },
  combat: {
    aspect: "mechanics",
    glyph: "〰",
    targetMode: "zone",
    range: "any",
    reach: 4,
    effects: {
      sawStripDuration: 4,
      sawStripDps: 7,
    },
  },
};

export default def;
