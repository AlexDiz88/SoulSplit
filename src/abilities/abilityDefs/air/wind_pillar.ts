import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "wind_pillar",
  name: "Ветряной столб",
  aspectId: "air",
  status: "одобрено",
  icon: "wind_pillar.png",
  hook: "зона: столбец через клик 36/24/24/24 воздуха",
  description:
    "Из выбранной клетки вверх и вниз взмывает столб ветра. Якорь рвёт сильнее, остальные клетки столбца - слабее.",
  cooldown: 7.5,
  manaCost: 34,
  castTime: null,
  damage: 36,
  application: "зона",
  zoneLabel: "столбец из 4 клеток через клик",
  effect: "урон",
  numbers: [
    "36 урона воздуха в клетке клика",
    "по 24 урона воздуха на трёх остальных клетках того же столбца",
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
      "`X` - клик, 36 урона воздуха, (dcol 0, drow 0)",
      "A - 24 урона, тот же столбец: (0, -2), (0, -1), (0, +1) относительно клика",
      "клетки за краем сетки игнорируются",
    ],
  },
  combat: {
    aspect: "air",
    glyph: "┃",
    targetMode: "zone",
    range: "any",
    reach: 4,
    effects: { zoneSecondaryRatio: 24 / 36 },
  },
};

export default def;
