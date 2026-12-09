import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "quarry_break",
  name: "Срыв добычи",
  aspectId: "hunt",
  status: "одобрено",
  icon: "quarry_break.png",
  hook: "цель: 26 физ; с Меткой охотника 52 и снятие метки",
  description:
    "Добивающий выстрел рвёт намеченную добычу. Если на цели уже висит метка охотника, стрела срывает её и бьёт вдвое сильнее.",
  cooldown: 6,
  manaCost: 28,
  castTime: null,
  damage: 26,
  application: "цель",
  zoneLabel: "нет",
  effect: "урон",
  numbers: [
    "26 физического урона по выбранному врагу",
    "если на цели Метка охотника: 52 физического урона и метка снимается",
  ],
  zone: null,
  combat: {
    aspect: "hunt",
    glyph: "✧",
    targetMode: "enemy",
    range: "ranged",
    reach: 4,
    damageChannel: "physical",
    attackRange: "ranged",
    effects: { hunterMarkMarkedDamage: 52 },
  },
};

export default def;
