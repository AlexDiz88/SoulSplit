import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "hunter_fervor",
  name: "Охотничий жар",
  aspectId: "hunt",
  status: "черновик",
  icon: "hunter_fervor.png",
  hook: "на себя: урон атаки повышен на 30% на 5 с, без урона по врагам",
  description:
    "Жар погони поднимается в крови героя. Автоатаки на короткий срок бьют заметно сильнее.",
  cooldown: 10,
  manaCost: 32,
  castTime: null,
  damage: 0,
  application: "на себя",
  zoneLabel: "нет",
  effect: "бафф",
  numbers: ["урон атаки повышен на 30% на 5 с", "без урона по врагам"],
  zone: null,
};

export default def;
