import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "spark_armor",
  name: "Искровая броня",
  aspectId: "lightning",
  status: "одобрено",
  icon: "spark_armor.png",
  hook: "на себя 6 с: каждый мили-удар по герою - 14 молнии бьющему + 1 стак шока",
  description:
    "Вокруг героя вспыхивает искровая оболочка. Каждый ближний удар по нему отвечает разрядом и шоком.",
  cooldown: 10,
  manaCost: 30,
  castTime: null,
  damage: 14,
  application: "на себя",
  zoneLabel: "нет",
  effect: "бафф, урон, дебафф",
  numbers: [
    "6 с: каждый мили-удар по герою наносит бьющему 14 урона молнии",
    "тот же удар вешает 1 стак шока на 5 с на бьющего",
  ],
  extra:
    "Срабатывает на каждый мили-удар в течение срока. Дальние атаки и способности без мили-удара оболочку не трогают. шок: +15%/стак к урону Молнии, до 3.",
  zone: null,
  combat: {
    aspect: "lightning",
    glyph: "⛨",
    targetMode: "self",
    range: "any",
    reach: 0,
    effects: {
      sparkArmorDuration: 6,
      sparkArmorReflectDamage: 14,
      shockDuration: 5,
      shockStacksAdd: 1,
      shockMaxStacks: 3,
      shockDamageAmpPerStack: 0.15,
    },
  },
};

export default def;
