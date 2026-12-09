import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "stone_pillar",
  name: "Каменный столб",
  aspectId: "earth",
  status: "одобрено",
  icon: "stone_pillar.png",
  hook: "зона: столбец через клик, каст 1.5 с: 36 в клике, по 24 на трёх клетках столбца",
  description:
    "Герой поднимает каменный столб вдоль выбранного столбца поля. Удар в точке клика сильнее, дальше по столбцу - слабее.",
  cooldown: 8,
  manaCost: 36,
  castTime: 1.5,
  damage: 36,
  application: "зона",
  zoneLabel: "столбец через клик (4 клетки)",
  effect: "урон",
  numbers: [
    "время каста 1.5 с",
    "клетка клика: 36 урона земли",
    "три остальные клетки того же столбца: по 24 урона земли",
  ],
  zone: {
    anchor: "клик",
    damage: "разный",
    rows: [
      [".", "A", ".", "."],
      [".", "A", ".", "."],
      [".", "X", ".", "."],
      [".", "A", ".", "."],
    ],
    notes: [
      "клик выбирает столбец; бьёт все 4 клетки столбца",
      "`X` - точка клика, 36 урона, (dcol 0, drow 0)",
      "A - 24 урона на остальных клетках того же столбца",
    ],
  },
  combat: {
    aspect: "earth",
    glyph: "┃",
    targetMode: "zone",
    range: "any",
    reach: 4,
    effects: {
      castTime: 1.5,
      zoneSecondaryRatio: 24 / 36,
    },
  },
};

export default def;
