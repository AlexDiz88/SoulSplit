import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "wolf_spirit",
  name: "Дух волка",
  aspectId: "beast",
  status: "черновик",
  icon: "wolf_spirit.png",
  hook: "призыв духа волка в свободный слот слева/справа от героя, кд 14 с",
  description:
    "Из тени выходит дух волка и встаёт у вашего плеча. Пока он рядом, он рвёт врагов клыками вместе с вами.",
  cooldown: 14,
  manaCost: 46,
  castTime: null,
  damage: 0,
  application: "на себя",
  zoneLabel: "нет",
  effect: "призыв",
  numbers: [
    "мгновенно: Дух волка в свободный слот призыва (слева или справа от героя; приоритет слева)",
    "до двух ваших духов одновременно (по одному в каждом слоте)",
  ],
  extra: "Если оба слота призыва заняты, призыв не срабатывает.",
};

export default def;
