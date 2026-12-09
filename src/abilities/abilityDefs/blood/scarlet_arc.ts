import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "scarlet_arc",
  name: "Алая дуга",
  aspectId: "blood",
  status: "одобрено",
  icon: "scarlet_arc.png",
  hook: "зона: клик пустой, кольцо 6 клеток; через 1.6 с 22 крови; по Метке крови +12",
  description:
    "Вокруг пустой точки собирается алая дуга. Через короткую паузу она срывается; носитель Метки крови страдает сильнее.",
  cooldown: 8,
  manaCost: 36,
  castTime: null,
  damage: 22,
  application: "зона",
  zoneLabel: "клик без эффекта, кольцо из 6 клеток, срыв с задержкой",
  effect: "урон, зона-поле",
  numbers: [
    "задержка до срыва 1.6 с",
    "22 урона крови на каждой клетке кольца",
    "если на цели Метка крови: дополнительно 12 урона крови (метка не снимается)",
  ],
  extra: "Повтор на том же якоре обновляет таймер срыва.",
  zone: {
    anchor: "клик",
    damage: "одинаковый",
    rows: [
      [".", "A", "A", "."],
      ["A", ".", ".", "A"],
      [".", ".", "+", "."],
      [".", "A", "A", "."],
    ],
    notes: [
      "`+` - точка клика, без мгновенного эффекта, (dcol 0, drow 0)",
      "A - через 1.6 с: 22 урона крови (+12 при Метке крови)",
      "A: (dcol -1, drow -2), (0, -2), (-2, -1), (+1, -1), (-1, +1), (0, +1)",
    ],
  },
  combat: {
    aspect: "blood",
    glyph: "⭕",
    targetMode: "zone",
    range: "any",
    reach: 4,
    effects: {
      reactionDelay: 1.6,
      scarletArcBrandBonus: 12,
    },
  },
};

export default def;
