import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "blade_whisper",
  name: "Шёпот клинков",
  aspectId: "stealth",
  status: "черновик",
  icon: "blade_whisper.png",
  hook: "все враги: каст 2 с, кд 12 с: 12 физич. всем + скорость атаки -25% на 3 с",
  description:
    "По полю проходит тихий шёпот клинков. Всех царапает сталь, и на миг руки врагов тяжелеют.",
  cooldown: 12,
  manaCost: 44,
  castTime: 2,
  damage: 12,
  application: "все враги",
  zoneLabel: "нет",
  effect: "урон, дебафф",
  numbers: [
    "время каста 2 с",
    "12 физического урона каждому врагу",
    "скорость атаки всех врагов снижена на 25% на 3 с",
  ],
  zone: null,
};

export default def;
