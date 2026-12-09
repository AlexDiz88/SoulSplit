import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "unstable_charge",
  name: "Нестабильный заряд",
  aspectId: "arcane",
  status: "одобрено",
  icon: "unstable_charge.png",
  hook: "цель: 22 аркана + нестабильный урон 8/с на 5 с (DoT Аркана, слот школы)",
  description:
    "В выбранного врага вшивается мерцающий заряд сырой магии. Он вспыхивает при касании и дальше рвёт цель нестабильным уроном аркана.",
  cooldown: 6,
  manaCost: 28,
  castTime: null,
  damage: 22,
  application: "цель",
  zoneLabel: "нет",
  effect: "урон, дебафф",
  numbers: [
    "22 урона аркана по выбранному врагу",
    "нестабильный урон: 8 урона аркана в секунду в течение 5 с",
    "DoT Аркана занимает слот школы этой цели и обновляется повторным применением",
  ],
  combat: {
    aspect: "arcane",
    glyph: "✶",
    targetMode: "cell",
    range: "ranged",
    reach: 4,
    effects: { unstablePerSec: 8, unstableDuration: 5 },
  },
};

export default def;
