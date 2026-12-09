import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "guise_shatter",
  name: "Срыв облика",
  aspectId: "illusion",
  status: "одобрено",
  icon: "guise_shatter.png",
  hook: "цель: 26 эфир; с Печатью миража 50 и снятие метки",
  description:
    "Эфир рвёт чужой облик. Если на цели уже горит Печать миража, удар выдирает её с силой и гасит метку.",
  cooldown: 6.5,
  manaCost: 30,
  castTime: null,
  damage: 26,
  application: "цель",
  zoneLabel: "нет",
  effect: "урон",
  numbers: [
    "26 урона эфиром по выбранному врагу",
    "если на цели Печать миража: 50 урона эфиром и снятие метки",
  ],
  zone: null,
  combat: {
    aspect: "illusion",
    glyph: "✧",
    targetMode: "enemy",
    range: "ranged",
    reach: 4,
    effects: { mirageSealMarkedDamage: 50 },
  },
};

export default def;
