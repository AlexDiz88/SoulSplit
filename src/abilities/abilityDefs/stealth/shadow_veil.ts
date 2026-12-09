import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "shadow_veil",
  name: "Теневая завеса",
  aspectId: "stealth",
  status: "одобрено",
  icon: "shadow_veil.png",
  hook: "на себя: 5 с уклонение от физических атак повышено на 35%",
  description:
    "Тень облегает тело завесой. Физические удары чаще скользят мимо.",
  cooldown: 10,
  manaCost: 30,
  castTime: null,
  damage: 0,
  application: "на себя",
  zoneLabel: "нет",
  effect: "бафф, защита",
  numbers: [
    "уклонение от физических атак повышено на 35% на 5 с",
    "без урона по врагам",
  ],
  zone: null,
  combat: {
    aspect: "stealth",
    glyph: "◐",
    targetMode: "self",
    range: "any",
    reach: 0,
    effects: {
      shadowVeilDuration: 5,
      shadowVeilEvasionBonus: 0.35,
    },
  },
};

export default def;
