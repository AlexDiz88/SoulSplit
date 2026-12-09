import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "backstab",
  name: "Удар в спину",
  aspectId: "stealth",
  status: "одобрено",
  icon: "backstab.png",
  hook: "цель: 32 физич.; с Меткой тени 58, снятие метки и гарантированный крит удара",
  description:
    "Герой бьёт из слепой зоны. Без метки это сильный укол; с Меткой тени удар становится добивающим критическим срывом.",
  cooldown: 6.5,
  manaCost: 28,
  castTime: null,
  damage: 32,
  application: "цель",
  zoneLabel: "нет",
  effect: "урон",
  numbers: [
    "32 физического урона по выбранному врагу",
    "если на цели Метка тени: 58 физического урона, удар считается критическим, метка снимается",
  ],
  zone: null,
  combat: {
    aspect: "stealth",
    glyph: "🗡",
    targetMode: "enemy",
    range: "melee",
    reach: 1,
    damageChannel: "physical",
    attackRange: "melee",
    effects: { shadowMarkMarkedDamage: 58 },
  },
};

export default def;
