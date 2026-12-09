import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "hellish_heat",
  name: "Адский зной",
  aspectId: "fire",
  status: "одобрено",
  icon: "hellish_heat.png",
  hook: "все враги: каст 2.5 с, кд 14 с: 14 огня всем; с горением +8 и обновление горения 8/с на 4 с",
  description:
    "Герой разгоняет жар по всему полю. Всех опаляет зной; уже горящие враги вспыхивают сильнее, и их горение обновляется.",
  cooldown: 14,
  manaCost: 48,
  castTime: 2.5,
  damage: 14,
  application: "все враги",
  zoneLabel: "нет",
  effect: "урон, дебафф",
  numbers: [
    "время каста 2.5 с",
    "14 урона огня каждому врагу",
    "если на цели уже есть горение: дополнительно 8 урона огня и горение 8 урона в секунду на 4 с",
  ],
  zone: null,
  combat: {
    aspect: "fire",
    glyph: "☀",
    targetMode: "all_enemies",
    range: "any",
    reach: 4,
    effects: {
      castTime: 2.5,
      hellishHeatBonusDamage: 8,
      burnPerSec: 8,
      burnDuration: 4,
    },
  },
};

export default def;
