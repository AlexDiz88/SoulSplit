import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "umbral_harvest",
  name: "Теневая жатва",
  aspectId: "dark",
  status: "одобрено",
  icon: "umbral_harvest.png",
  hook: "цель: 30 тьмы + лечение героя 15",
  description:
    "Тень вытягивает силу из выбранного врага и отдаёт её герою. Рана врага становится вашей пищей.",
  cooldown: 6,
  manaCost: 28,
  castTime: null,
  damage: 30,
  application: "цель",
  zoneLabel: "нет",
  effect: "урон, лечение",
  numbers: [
    "30 урона тьмы по выбранному врагу",
    "герой восстанавливает 15 здоровья",
  ],
  zone: null,
  combat: {
    aspect: "dark",
    glyph: "☾",
    targetMode: "enemy",
    range: "ranged",
    reach: 4,
    damageChannel: "magical",
    attackRange: "ranged",
    effects: { healAmount: 15 },
  },
};

export default def;
