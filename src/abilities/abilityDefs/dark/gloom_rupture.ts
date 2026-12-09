import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "gloom_rupture",
  name: "Срыв мрака",
  aspectId: "dark",
  status: "одобрено",
  icon: "gloom_rupture.png",
  hook: "цель: 26 тьмы; с Печатью мрака 52 и снятие печати",
  description:
    "Тень на цели рвётся разом. Если уже висит печать мрака, срыв снимает её и бьёт вдвое сильнее.",
  cooldown: 6,
  manaCost: 28,
  castTime: null,
  damage: 26,
  application: "цель",
  zoneLabel: "нет",
  effect: "урон",
  numbers: [
    "26 урона тьмы по выбранному врагу",
    "если на цели Печать мрака: 52 урона тьмы и печать снимается",
  ],
  zone: null,
  combat: {
    aspect: "dark",
    glyph: "✱",
    targetMode: "enemy",
    range: "ranged",
    reach: 4,
    damageChannel: "magical",
    attackRange: "ranged",
    effects: { gloomSealMarkedDamage: 52 },
  },
};

export default def;
