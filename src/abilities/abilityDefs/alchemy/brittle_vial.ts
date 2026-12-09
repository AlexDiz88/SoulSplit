import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "brittle_vial",
  name: "Хрупкая колба",
  aspectId: "alchemy",
  status: "одобрено",
  icon: "brittle_vial.png",
  hook: "цель: 26 кислоты + метка Реагент 6 с (для Взрыва реагента / Кольца реакции)",
  description:
    "В цель летит тонкостенная колба. Она слегка обжигает и оставляет на враге нестабильный реагент, готовый к детонации.",
  cooldown: 5,
  manaCost: 20,
  castTime: null,
  damage: 26,
  application: "цель",
  zoneLabel: "нет",
  effect: "урон, дебафф",
  numbers: [
    "26 урона кислотой по выбранному врагу",
    "метка Реагент на 6 с",
  ],
  extra:
    "На цели одна метка Реагент. Повторное применение обновляет срок. Взрыв реагента и Кольцо реакции усиливаются по целям с этой меткой.",
  combat: {
    aspect: "alchemy",
    glyph: "🫙",
    targetMode: "cell",
    range: "ranged",
    reach: 4,
    effects: { reagentDuration: 6 },
  },
};

export default def;
