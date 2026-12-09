import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "terror_chorus",
  name: "Хор ужаса",
  aspectId: "mind",
  status: "одобрено",
  icon: "terror_chorus.png",
  hook: "все враги: каст 2.5 с, кд 14 с: 12 разума всем + страх 2 с; по Печати воли +8 и страх 3 с",
  description:
    "Герой поднимает хор ужаса по всему полю. Всех царапает разум и гонит страх; носитель Печати воли страдает дольше.",
  cooldown: 14,
  manaCost: 48,
  castTime: 2.5,
  damage: 12,
  application: "все враги",
  zoneLabel: "нет",
  effect: "урон, контроль",
  numbers: [
    "время каста 2.5 с",
    "12 урона разума каждому врагу",
    "страх 2 с: враг не атакует героя",
    "если на цели Печать воли: дополнительно 8 урона разума и страх 3 с (метка не снимается)",
  ],
  zone: null,
  combat: {
    aspect: "mind",
    glyph: "♫",
    targetMode: "all_enemies",
    range: "any",
    reach: 0,
    effects: {
      castTime: 2.5,
      fearDuration: 2,
      willSealBonusDamage: 8,
      willSealFearDuration: 3,
    },
  },
};

export default def;
