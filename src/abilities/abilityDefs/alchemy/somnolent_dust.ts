import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "somnolent_dust",
  name: "Дремотная пыль",
  aspectId: "alchemy",
  status: "черновик",
  icon: "somnolent_dust.png",
  hook: "все враги: без урона, урон атаки всех врагов -25% на 4 с",
  description:
    "По полю рассыпается тонкая пыль снотворных солей. Враги тяжелеют: их удары на время слабеют.",
  cooldown: 9,
  manaCost: 34,
  castTime: null,
  damage: 0,
  application: "все враги",
  zoneLabel: "нет",
  effect: "дебафф",
  numbers: [
    "урон атаки всех врагов снижен на 25% на 4 с",
  ],
};

export default def;
