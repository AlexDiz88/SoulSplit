import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "bone_servant",
  name: "Костяной слуга",
  aspectId: "necromancy",
  status: "одобрено",
  icon: "bone_servant.png",
  hook:
    "призыв костяного прислужника в свободный слот слева/справа от героя, кд 14 с",
  description:
    "Срывает с земли кость и натягивает на неё остаток чужой воли. Прислужник встаёт в свободный слот союзника у вашего портрета и бьёт врагов издалека, пока не рассыплется.",
  cooldown: 14,
  manaCost: 48,
  castTime: null,
  damage: 0,
  application: "на себя",
  zoneLabel: "нет",
  effect: "призыв",
  numbers: [
    "мгновенно: Костяной прислужник в свободный слот призыва (слева или справа от героя; приоритет слева)",
    "до двух ваших прислужников одновременно (по одному в каждом слоте)",
    "костяной слуга: 90 HP, автоатака 16 физического урона каждые 1.5 с, досягаемость 3 ряда",
  ],
  extra: "Если оба слота призыва заняты, призыв не срабатывает.",
  combat: {
    aspect: "necromancy",
    glyph: "🦴",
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
