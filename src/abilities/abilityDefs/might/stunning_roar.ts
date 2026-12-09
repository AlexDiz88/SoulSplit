import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "stunning_roar",
  name: "Оглушающий рёв",
  aspectId: "might",
  status: "черновик",
  icon: "stunning_roar.png",
  hook: "все враги: каст 2.5 с, кд 14 с: 14 физич. всем + оглушение 1.2 с",
  description:
    "Герой собирает дыхание и рвёт поле рёвом. Всех трясёт короткий удар и оглушение.",
  cooldown: 14,
  manaCost: 48,
  castTime: 2.5,
  damage: 14,
  application: "все враги",
  zoneLabel: "нет",
  effect: "урон, контроль",
  numbers: [
    "время каста 2.5 с",
    "14 физического урона каждому врагу",
    "оглушение 1.2 с у каждого поражённого",
  ],
  zone: null,
};

export default def;
