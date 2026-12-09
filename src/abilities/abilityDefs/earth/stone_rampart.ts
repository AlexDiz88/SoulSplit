import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "stone_rampart",
  name: "Каменный вал",
  aspectId: "earth",
  status: "одобрено",
  icon: "stone_rampart.png",
  hook: "зона: ряд из 3 клеток, 40 в клике + оглушение 1.2 с, по 28 на соседях",
  description:
    "Из земли встаёт короткий каменный вал через выбранный ряд. Центр вала сбивает с ног, края бьют слабее.",
  cooldown: 7.5,
  manaCost: 34,
  castTime: null,
  damage: 40,
  application: "зона",
  zoneLabel: "горизонтальный ряд из 3 клеток, клик в центре",
  effect: "урон, контроль",
  numbers: [
    "клетка клика: 40 урона земли и оглушение на 1.2 с",
    "две соседние клетки по горизонтали: по 28 урона земли",
  ],
  zone: {
    anchor: "клик",
    damage: "разный",
    rows: [
      [".", ".", ".", "."],
      [".", "A", "X", "A"],
      [".", ".", ".", "."],
      [".", ".", ".", "."],
    ],
    notes: [
      "`X` - точка клика, 40 урона + оглушение 1.2 с, (dcol 0, drow 0)",
      "A - 28 урона, (dcol -1, drow 0) и (dcol +1, drow 0)",
    ],
  },
  combat: {
    aspect: "earth",
    glyph: "▓",
    targetMode: "zone",
    range: "any",
    reach: 4,
    effects: {
      zoneSecondaryRatio: 28 / 40,
      stunDuration: 1.2,
    },
  },
};

export default def;
