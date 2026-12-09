import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "wound_suppress",
  name: "Подавление ран",
  aspectId: "might",
  status: "одобрено",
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
  combat: {
    aspect: "might",
    glyph: "✘",
    targetMode: "enemy",
    range: "any",
    reach: 4,
    damageChannel: "physical",
    attackRange: "melee",
    effects: { healReduceDuration: 6, healReducePotency: 0.5 },
  },
};

export default def;
