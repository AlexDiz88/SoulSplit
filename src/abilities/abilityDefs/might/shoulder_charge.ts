import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "shoulder_charge",
  name: "Рывок плечом",
  aspectId: "might",
  status: "одобрено",
  icon: "shoulder_charge.png",
  hook: "цель: 30 физич. + сдвиг цели на 1 шаг ближе к герою (если место свободно)",
  description:
    "Герой срывается плечом вперёд и врезается во врага. Удар тянет цель ближе, если путь свободен.",
  cooldown: 7,
  manaCost: 30,
  castTime: null,
  damage: 30,
  application: "цель",
  zoneLabel: "нет",
  effect: "урон, контроль",
  numbers: [
    "30 физического урона по выбранному врагу",
    "цель сдвигается на 1 шаг ближе к герою, если клетка свободна",
  ],
  extra: "Если сдвиг невозможен, урон всё равно проходит.",
  zone: null,
  combat: {
    aspect: "might",
    glyph: "⊳",
    targetMode: "enemy",
    range: "any",
    reach: 4,
    damageChannel: "physical",
    attackRange: "melee",
  },
};

export default def;
