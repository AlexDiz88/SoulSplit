import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "blight_transfer",
  name: "Перенос порчи",
  aspectId: "witchcraft",
  status: "одобрено",
  icon: "blight_transfer.png",
  hook: "цель: 28 порча; с Гнилой печатью - снять и перенести на соседа манхэттен ≤2 с +18",
  description:
    "Порча срывается с одной цели и перепрыгивает на другую. Гнилая печать уходит вместе с ней и бьёт нового носителя сильнее.",
  cooldown: 7,
  manaCost: 30,
  castTime: null,
  damage: 28,
  application: "цель",
  zoneLabel: "нет",
  effect: "урон, дебафф",
  numbers: [
    "28 урона порчей по выбранному врагу",
    "если на цели Гнилая печать и есть другой враг в манхэттен ≤2: печать снимается с цели и вешается на этого врага на оставшийся срок, тот получает дополнительно 18 урона порчей",
    "если печати нет или подходящей второй цели нет - только базовый удар по выбранному",
  ],
  extra: "Приоритет переноса: ближайший другой враг; при равной дистанции - с наибольшим текущим здоровьем.",
  zone: null,
  combat: {
    aspect: "witchcraft",
    glyph: "⇄",
    targetMode: "enemy",
    range: "ranged",
    reach: 4,
    effects: {
      blightTransferBonus: 18,
    },
  },
};

export default def;
