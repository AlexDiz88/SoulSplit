import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "rending_wound",
  name: "Рваная рана",
  aspectId: "beast",
  status: "одобрено",
  icon: "rending_wound.png",
  hook: "28 физ + кровотечение 8/с на 5 с (DoT Духа Зверя, слот школы)",
  description:
    "Когти духа рвут плоть выбранного врага. Рана не смыкается и продолжает кровоточить.",
  cooldown: 5.5,
  manaCost: 26,
  castTime: null,
  damage: 28,
  application: "цель",
  zoneLabel: "нет",
  effect: "урон, дебафф",
  numbers: [
    "28 физического урона по выбранному врагу",
    "кровотечение 8 физического урона в секунду на 5 с",
  ],
  combat: {
    aspect: "beast",
    glyph: "🩸",
    targetMode: "enemy",
    range: "melee",
    reach: 1,
    damageChannel: "physical",
    attackRange: "melee",
    effects: { bleedPerSec: 8, bleedDuration: 5 },
  },
};

export default def;
