import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "spark_armor",
  name: "Искровая броня",
  aspectId: "lightning",
  status: "черновик",
  icon: "spark_armor.png",
  hook: "на себя 6 с: каждый мили-удар по герою - 14 молнии бьющему + 1 стак шока",
  description:
    "Вокруг героя вспыхивает искровая оболочка. Каждый ближний удар по нему отвечает разрядом и шоком.",
  cooldown: 10,
  manaCost: 30,
  castTime: null,
  damage: 0,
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
};

export default def;
