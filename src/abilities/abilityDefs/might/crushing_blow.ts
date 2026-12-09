import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "crushing_blow",
  name: "Сокрушающий удар",
  aspectId: "might",
  status: "черновик",
  icon: "crushing_blow.png",
  hook: "цель: 44 физич. + оглушение 1.8 с; только ближний ряд",
  description:
    "Герой обрушивает тяжёлый удар на ближайшего врага. Цель на миг теряет сознание от силы столкновения.",
  cooldown: 6.5,
  manaCost: 28,
  castTime: null,
  damage: 44,
  application: "цель",
  zoneLabel: "нет",
  effect: "урон, контроль",
  numbers: [
    "44 физического урона по выбранному врагу",
    "оглушение 1.8 с",
    "только цели в ближнем ряду",
  ],
  zone: null,
};

export default def;
