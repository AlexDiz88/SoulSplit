import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "clockwork_charge",
  name: "Часовой заряд",
  aspectId: "mechanics",
  status: "одобрено",
  icon: "clockwork_charge.png",
  hook: "зона: клик - заряд; через 2 с 42 механика только на клетке клика (даже без врага)",
  description:
    "На клетку кладётся часовой заряд. Он тикает и срывается по таймеру - цель не нужна, взрыв бьёт саму клетку.",
  cooldown: 7.5,
  manaCost: 32,
  castTime: null,
  damage: 42,
  application: "зона",
  zoneLabel: "клик: заряд с отложенным срывом на одной клетке",
  effect: "урон, зона-поле",
  numbers: [
    "на клетке клика появляется заряд на 2 с",
    "через 2 с: 42 урона механикой любому врагу на этой клетке",
    "если клетка пуста в момент срыва - урон не проходит, заряд всё равно сгорает",
    "повтор на том же якоре обновляет таймер",
  ],
  extra: "Заряд - устройство Механики. Синхронный залп срывает его досрочно.",
  zone: {
    anchor: "клик",
    damage: "одинаковый",
    rows: [
      [".", ".", ".", "."],
      [".", ".", ".", "."],
      [".", ".", "X", "."],
      [".", ".", ".", "."],
    ],
    notes: ["X - точка клика: установка заряда, срыв через 2 с, (dcol 0, drow 0)"],
  },
  combat: {
    aspect: "mechanics",
    glyph: "⏱",
    targetMode: "zone",
    range: "any",
    reach: 4,
    effects: { chargeDelay: 2 },
  },
};

export default def;
