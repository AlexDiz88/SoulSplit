import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "wound_suppress",
  name: "Подавление ран",
  aspectId: "might",
  status: "черновик",
  icon: "wound_suppress.png",
  hook: "цель: 20 физич. + получаемое лечение цели снижено на 50% на 6 с",
  description:
    "Герой бьёт так, чтобы рана не сходилась. Цель получает короткий урон, а её лечение слабеет.",
  cooldown: 8,
  manaCost: 28,
  castTime: null,
  damage: 20,
  application: "цель",
  zoneLabel: "нет",
  effect: "урон, дебафф",
  numbers: [
    "20 физического урона по выбранному врагу",
    "получаемое целью лечение снижено на 50% на 6 с",
  ],
  zone: null,
};

export default def;
