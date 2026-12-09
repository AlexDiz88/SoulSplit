import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "thorn_swarm",
  name: "Рой шипов",
  aspectId: "nature",
  status: "одобрено",
  icon: "thorn_swarm.png",
  hook: "все враги: каст 2.5 с, кд 14 с: 13 природы всем; с ядом +8 и удержание 1.5 с",
  description:
    "Герой поднимает рой шипов по всему полю. Всех царапает природа; уже отравленные враги ещё и увязают на месте.",
  cooldown: 14,
  manaCost: 48,
  castTime: 2.5,
  damage: 13,
  application: "все враги",
  zoneLabel: "нет",
  effect: "урон, контроль",
  numbers: [
    "время каста 2.5 с",
    "13 урона природы каждому врагу",
    "если на цели уже есть яд: дополнительно 8 урона природы и удержание на клетке 1.5 с",
  ],
  zone: null,
  combat: {
    aspect: "nature",
    glyph: "⚔",
    targetMode: "all_enemies",
    range: "any",
    reach: 4,
    effects: {
      castTime: 2.5,
      poisonBonusDamage: 8,
      rootDuration: 1.5,
    },
  },
};

export default def;
