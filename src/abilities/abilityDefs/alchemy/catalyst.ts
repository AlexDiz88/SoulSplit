import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "catalyst",
  name: "Катализ",
  aspectId: "alchemy",
  status: "одобрено",
  icon: "catalyst.png",
  hook: "24 кислота; при любом DoT (any_dot) +22 и длительность этого DoT +2 с",
  description:
    "В уже идущую реакцию на теле врага вливают катализатор: вспышка урона и чужой урон со временем длится дольше.",
  cooldown: 6.5,
  manaCost: 28,
  castTime: null,
  damage: 24,
  application: "цель",
  zoneLabel: "нет",
  effect: "урон",
  numbers: [
    "24 урона кислотой по выбранному врагу",
    "если на цели уже есть урон со временем от любого источника: дополнительно 22 урона кислотой, длительность этого эффекта увеличивается на 2 с",
  ],
  combat: {
    aspect: "alchemy",
    glyph: "⚗️",
    targetMode: "cell",
    range: "ranged",
    reach: 4,
    effects: { catalystBonusDamage: 22, catalystDotExtendSec: 2 },
  },
};

export default def;
