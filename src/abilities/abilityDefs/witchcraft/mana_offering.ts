import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "mana_offering",
  name: "Жертва маны",
  aspectId: "witchcraft",
  status: "одобрено",
  icon: "mana_offering.png",
  hook: "на себя: дополнительно 30 маны, лечение 45, без урона врагам",
  description:
    "Герой отдаёт часть магической силы в жертву. Сила утекает, но раны на теле затягиваются.",
  cooldown: 8,
  manaCost: 28,
  castTime: null,
  damage: 0,
  application: "на себя",
  zoneLabel: "нет",
  effect: "лечение",
  numbers: [
    "дополнительно расходует 30 маны сверх стоимости способности",
    "лечение героя на 45",
    "если маны не хватает на дополнительный расход - способность не срабатывает",
  ],
  zone: null,
  combat: {
    aspect: "witchcraft",
    glyph: "✝",
    targetMode: "self",
    range: "any",
    reach: 0,
    effects: {
      extraManaCost: 30,
      healAmount: 45,
    },
  },
};

export default def;
