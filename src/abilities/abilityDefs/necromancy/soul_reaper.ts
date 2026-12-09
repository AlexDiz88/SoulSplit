import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "soul_reaper",
  name: "Жнец душ",
  aspectId: "necromancy",
  status: "одобрено",
  icon: "soul_reaper.png",
  hook:
    "цель: 28 смерти; с Клеймом тлена 54 + разложение 8/с 3 с и снятие; иначе при HP цели ≤35% - 48",
  description:
    "Тянет косу из чужой смерти и рубит душу на месте. По клейму тлена удар срывает печать и оставляет гниль; без клейма коса жадно добивает тех, кто уже на краю.",
  cooldown: 5.5,
  manaCost: 28,
  castTime: null,
  damage: 28,
  application: "цель",
  zoneLabel: "нет",
  effect: "урон, дебафф",
  numbers: [
    "28 урона смерти по выбранному врагу",
    "если на цели Клеймо тлена: 54 урона смерти, разложение 8 в секунду на 3 с, клеймо снимается",
    "иначе, если у цели не больше 35% здоровья: 48 урона смерти вместо 28",
  ],
  combat: {
    aspect: "necromancy",
    glyph: "✂",
    targetMode: "enemy",
    range: "ranged",
    reach: 4,
    damageChannel: "magical",
    attackRange: "ranged",
    effects: {
      taintBrandMarkedDamage: 54,
      executeHpThreshold: 0.35,
      executeDamage: 48,
      decayPerSec: 8,
      decayDuration: 3,
    },
  },
};

export default def;
