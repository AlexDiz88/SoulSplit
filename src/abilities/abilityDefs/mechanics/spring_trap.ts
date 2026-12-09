import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "spring_trap",
  name: "Пружинный капкан",
  aspectId: "mechanics",
  status: "одобрено",
  icon: "spring_trap.png",
  hook: "зона: клик - мина 10 с; при входе врага 32 механика + оглушение 1.2 с, мина сгорает",
  description:
    "На клетке щёлкает пружинный капкан. Он молчит, пока враг не ступит на него - тогда механизм срывается и оглушает.",
  cooldown: 8,
  manaCost: 28,
  castTime: null,
  damage: 32,
  application: "зона",
  zoneLabel: "клик: установка капкана на клетку",
  effect: "урон, контроль, зона-поле",
  numbers: [
    "на клетке клика появляется капкан на 10 с (клетка должна быть свободна от врага и другого вашего устройства)",
    "когда враг впервые оказывается на этой клетке: 32 урона механикой, оглушение 1.2 с, капкан исчезает",
    "повторная установка на ту же клетку обновляет срок",
  ],
  extra: "Капкан - устройство Механики. Не срабатывает от прохождения героя.",
  zone: {
    anchor: "клик",
    damage: "одинаковый",
    rows: [
      [".", ".", ".", "."],
      [".", ".", ".", "."],
      [".", ".", "X", "."],
      [".", ".", ".", "."],
    ],
    notes: ["X - точка клика: установка капкана, (dcol 0, drow 0)"],
  },
  combat: {
    aspect: "mechanics",
    glyph: "⬡",
    targetMode: "zone",
    range: "any",
    reach: 4,
    effects: {
      trapDuration: 10,
      stunDuration: 1.2,
    },
  },
};

export default def;
