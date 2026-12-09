import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "ash_ring",
  name: "Пепельное кольцо",
  aspectId: "fire",
  status: "одобрено",
  icon: "ash_ring.png",
  hook: "зона: клик пустой, кольцо 4 клеток; через 1.5 с 22 огня; по клейму +10",
  description:
    "Вокруг пустой точки собирается кольцо пепла. Через короткую паузу оно вспыхивает; носитель Клейма жара страдает сильнее.",
  cooldown: 8,
  manaCost: 36,
  castTime: null,
  damage: 22,
  application: "зона",
  zoneLabel: "клик без эффекта, ортогональное кольцо из 4 клеток, срыв с задержкой",
  effect: "урон, зона-поле",
  numbers: [
    "задержка до срыва 1.5 с",
    "22 урона огня на каждой клетке кольца",
    "если на цели Клеймо жара: дополнительно 10 урона огня (метка не снимается)",
  ],
  extra: "Повтор на том же якоре обновляет таймер срыва.",
  zone: {
    anchor: "клик",
    damage: "одинаковый",
    rows: [
      [".", ".", "A", "."],
      [".", "A", "+", "A"],
      [".", ".", "A", "."],
      [".", ".", ".", "."],
    ],
    notes: [
      "`+` - точка клика, без мгновенного эффекта, (dcol 0, drow 0)",
      "A - через 1.5 с: 22 урона огня (+10 при Клейме жара)",
      "A: (dcol 0, drow -1), (-1, 0), (+1, 0), (0, +1)",
    ],
  },
  combat: {
    aspect: "fire",
    glyph: "◎",
    targetMode: "zone",
    range: "any",
    reach: 4,
    effects: {
      reactionDelay: 1.5,
      ashRingBrandBonus: 10,
    },
  },
};

export default def;
