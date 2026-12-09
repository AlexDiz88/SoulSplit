import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "will_strike",
  name: "Удар воли",
  aspectId: "mind",
  status: "одобрено",
  icon: "will_strike.png",
  hook: "цель: 30 разума + оглушение воли 1.5 с (блок действий); по Печати воли +10 и оглушение 2.2 с",
  description:
    "Герой бьёт врага чистой волей. Удар коротко оглушает разум цели; Печать воли делает удар тяжелее.",
  cooldown: 6,
  manaCost: 26,
  castTime: null,
  damage: 30,
  application: "цель",
  zoneLabel: "нет",
  effect: "урон, контроль",
  numbers: [
    "30 урона разума по выбранному врагу",
    "оглушение воли 1.5 с: цель не атакует, не кастует и не перемещается",
    "если на цели Печать воли: дополнительно 10 урона разума и оглушение 2.2 с (метка не снимается)",
  ],
  zone: null,
  combat: {
    aspect: "mind",
    glyph: "✦",
    targetMode: "cell",
    range: "ranged",
    reach: 4,
    effects: {
      stunDuration: 1.5,
      willSealBonusDamage: 10,
      willSealStunDuration: 2.2,
    },
  },
};

export default def;
