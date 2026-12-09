import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "hunting_hound",
  name: "Гончая",
  aspectId: "hunt",
  status: "одобрено",
  icon: "hunting_hound.png",
  hook: "на себя: призыв гончей в свободный слот (приоритет слева); автоатака 14 физ каждые 1.6 с",
  description:
    "Герой спускает охотничью гончую. Пёс встаёт у плеча и рвёт ближайших врагов, пока держится в бою.",
  cooldown: 12,
  manaCost: 40,
  castTime: 1.5,
  damage: 0,
  application: "на себя",
  zoneLabel: "нет",
  effect: "призыв",
  numbers: [
    "время каста 1.5 с",
    "призывает гончую в свободный слот призыва (приоритет слева)",
    "если оба слота заняты - способность не срабатывает",
    "гончая: автоатака 14 физического урона каждые 1.6 с по ближайшему врагу в досягаемости",
  ],
  extra: "Гончая занимает слот слева или справа от героя, не клетку сетки врагов.",
  zone: null,
  combat: {
    aspect: "hunt",
    glyph: "🐾",
    targetMode: "self",
    range: "any",
    reach: 0,
    effects: {
      castTime: 1.5,
      summonHp: 85,
      summonAtk: 14,
      summonAutoCd: 1.6,
      summonReach: 2,
    },
  },
};

export default def;
