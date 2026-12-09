import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "coal_trail",
  name: "Угольная тропа",
  aspectId: "fire",
  status: "одобрено",
  icon: "coal_trail.png",
  hook: "зона: диагональ 3 клетки через клик; 18 огня сразу + поле горения 6/с на 4 с",
  description:
    "По диагонали от выбранной точки сыплются раскалённые угли. Они бьют сразу и оставляют на клетках тлеющую тропу.",
  cooldown: 7.5,
  manaCost: 32,
  castTime: null,
  damage: 18,
  application: "зона",
  zoneLabel: "диагональ из трёх клеток через клик, след на клетках",
  effect: "урон, дебафф, зона-поле",
  numbers: [
    "18 урона огня на каждой клетке узора",
    "на этих клетках поле: 6 урона огня в секунду, 4 с",
    "враг получает урон поля, пока стоит на клетке",
  ],
  extra: "Повтор по тем же клеткам обновляет срок поля.",
  zone: {
    anchor: "клик",
    damage: "одинаковый",
    rows: [
      [".", "A", ".", "."],
      [".", ".", "X", "."],
      [".", ".", ".", "A"],
      [".", ".", ".", "."],
    ],
    notes: [
      "X - клик, 18 урона и поле, (dcol 0, drow 0)",
      "A - 18 урона и поле: (dcol -1, drow -1), (dcol +1, drow +1)",
    ],
  },
  combat: {
    aspect: "fire",
    glyph: "〰",
    targetMode: "zone",
    range: "any",
    reach: 4,
    effects: {
      fissureDps: 6,
      fissureDuration: 4,
    },
  },
};

export default def;
