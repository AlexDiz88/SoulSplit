import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "ash_pillar",
  name: "Столб праха",
  aspectId: "necromancy",
  status: "одобрено",
  icon: "ash_pillar.png",
  hook:
    "зона: столбец через клик; через 1.8 с 28/18/18/18 смерти; по Клейму тлена +12 и снятие",
  description:
    "Отмеченная линия поля вспучивается могильной пылью. Через мгновение столб праха рвётся вверх и рвёт тех, кто остался в тени.",
  cooldown: 8,
  manaCost: 36,
  castTime: null,
  damage: 28,
  application: "зона",
  zoneLabel: "столбец через клик, удар с задержкой",
  effect: "урон, зона-поле",
  numbers: [
    "через 1.8 с после применения: урон смерти по столбцу",
    "клетка клика: 28 урона смерти",
    "остальные клетки столбца: по 18 урона смерти",
    "по цели с Клеймом тлена: дополнительно 12 урона смерти и снятие клейма",
  ],
  zone: {
    anchor: "клик",
    damage: "разный",
    rows: [
      [".", "A", ".", "."],
      [".", "B", ".", "."],
      [".", "X", ".", "."],
      [".", "B", ".", "."],
    ],
    notes: [
      "клик выбирает столбец; через 1.8 с бьёт все 4 клетки столбца",
      "`X` - точка клика, 28 урона смерти, (dcol 0, drow 0)",
      "A/B - по 18 урона смерти на остальных клетках того же столбца",
      "клетки столбца за краем поля игнорируются",
    ],
  },
  combat: {
    aspect: "necromancy",
    glyph: "▮",
    targetMode: "zone",
    range: "any",
    reach: 4,
    effects: {
      reactionDelay: 1.8,
      zoneSecondaryRatio: 18 / 28,
      ashPillarBrandBonus: 12,
    },
  },
};

export default def;
