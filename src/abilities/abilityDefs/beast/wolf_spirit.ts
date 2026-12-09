import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "wolf_spirit",
  name: "Дух волка",
  aspectId: "beast",
  status: "одобрено",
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
    "дух волка: 90 HP, автоатака 16 физического урона каждые 1.5 с, досягаемость 3 ряда",
  ],
  extra: "Если оба слота призыва заняты, призыв не срабатывает.",
  combat: {
    aspect: "beast",
    glyph: "🐺",
    targetMode: "self",
    range: "any",
    reach: 0,
    effects: {
      summonHp: 90,
      summonAtk: 16,
      summonAutoCd: 1.5,
      summonReach: 3,
    },
  },
};

export default def;
