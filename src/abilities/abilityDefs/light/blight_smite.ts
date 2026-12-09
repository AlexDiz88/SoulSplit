import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "blight_smite",
  name: "Кара скверны",
  aspectId: "light",
  status: "черновик",
  icon: "blight_smite.png",
  hook: "цель: 28 света; +22, если аспект цели смерть или тьма",
  description:
    "Герой обрушивает кару света на выбранного врага. По твари смерти или тьмы удар вспыхивает сильнее.",
  cooldown: 5.5,
  manaCost: 26,
  castTime: null,
  damage: 28,
  application: "цель",
  zoneLabel: "нет",
  effect: "урон",
  numbers: [
    "28 урона света по выбранному врагу",
    "если аспект цели смерть или тьма: дополнительно 22 урона света",
  ],
  zone: null,
};

export default def;
