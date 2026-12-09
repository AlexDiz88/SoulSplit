import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "grove_warden",
  name: "Страж поросли",
  aspectId: "nature",
  status: "черновик",
  icon: "grove_warden.png",
  hook: "на себя: призыв стража поросли в свободный слот слева/справа от героя, кд 14 с",
  description:
    "Из листвы собирается страж поросли и встаёт у плеча героя. Пока он рядом, он бьёт врагов вместе с вами.",
  cooldown: 14,
  manaCost: 46,
  castTime: null,
  damage: 0,
  application: "на себя",
  zoneLabel: "нет",
  effect: "призыв",
  numbers: [
    "мгновенно: Страж поросли в свободный слот призыва (слева или справа от героя; приоритет слева)",
    "до двух ваших призванных существ одновременно (по одному в каждом слоте)",
  ],
  extra: "Если оба слота призыва заняты, призыв не срабатывает. Это слот у портрета, не клетка сетки.",
  zone: null,
};

export default def;
