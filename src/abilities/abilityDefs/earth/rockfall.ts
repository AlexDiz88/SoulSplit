import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "rockfall",
  name: "Обвал",
  aspectId: "earth",
  status: "одобрено",
  icon: "rockfall.png",
  hook:
    "зона: две пачки по 2 клетки с пропуском через пустой клик; через 1.8 с по 30 земли; по рыхлости +12",
  description:
    "Над двумя участками поля нависают глыбы. Через короткую паузу они обрушиваются; рыхлый грунт принимает удар тяжелее.",
  cooldown: 9,
  manaCost: 38,
  castTime: null,
  damage: 30,
  application: "зона",
  zoneLabel: "клик пустой, две пачки по 2 клетки с пропуском через клик",
  effect: "урон, зона-поле",
  numbers: [
    "через 1.8 с после применения: 30 урона земли на каждой клетке обеих пачек",
    "если на цели есть рыхлость: +12 урона земли",
  ],
  extra:
    "Клетка клика эффекта не получает. Часть узора за краем поля просто не срабатывает.",
  zone: {
    anchor: "клик",
    damage: "одинаковый",
    rows: [
      [".", ".", ".", "."],
      [".", "A", "A", "."],
      [".", ".", "+", "."],
      [".", "B", "B", "."],
    ],
    notes: [
      "`+` - точка клика, без эффекта, (dcol 0, drow 0)",
      "A - через 1.8 с: 30 земли (+12 при рыхлости), (dcol -1, drow -1) и (dcol 0, drow -1)",
      "B - через 1.8 с: 30 земли (+12 при рыхлости), (dcol -1, drow +1) и (dcol 0, drow +1)",
    ],
  },
  combat: {
    aspect: "earth",
    glyph: "▾",
    targetMode: "zone",
    range: "any",
    reach: 4,
    effects: {
      reactionDelay: 1.8,
      rockfallFriableBonus: 12,
    },
  },
};

export default def;
