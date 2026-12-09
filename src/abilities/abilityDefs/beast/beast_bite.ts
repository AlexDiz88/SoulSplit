import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "beast_bite",
  name: "Укус зверя",
  aspectId: "beast",
  status: "одобрено",
  icon: "beast_bite.png",
  hook: "42 физ + метка добычи: входящий урон цели +25%, 6 с",
  description:
    "Дух хищника вонзается в выбранного врага и оставляет метку добычи: раны на цели зияют шире, и любой удар по ней бьёт сильнее.",
  cooldown: 5,
  manaCost: 26,
  damage: 42,
  application: "цель",
  zoneLabel: "нет",
  effect: "урон, дебафф",
  numbers: [
    "42 физического урона по выбранному врагу",
    "метка добычи 6 с: входящий урон по цели повышен на 25%",
  ],
  zone: null,
  combat: {
    aspect: "beast",
    glyph: "🦷",
    targetMode: "enemy",
    range: "melee",
    reach: 1,
    damageChannel: "physical",
    attackRange: "melee",
    effects: {
      damageTakenAmpDuration: 6,
      damageTakenAmpPotency: 0.25,
    },
  },
};

export default def;
