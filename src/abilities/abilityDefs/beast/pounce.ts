import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "pounce",
  name: "Прыжок на добычу",
  aspectId: "beast",
  status: "черновик",
  icon: "pounce.png",
  hook: "40 физ + оглушение 1.5 с при любом дебаффе (вкл. DoT)",
  description:
    "Дух срывается с места на выбранного врага. Если на цели уже висит любой дебафф, удар сбивает её с ног.",
  cooldown: 6.5,
  manaCost: 28,
  damage: 0,
  application: "цель",
  zoneLabel: "1-2",
  effect: "урон, контроль",
  numbers: [
    "40 физического урона по выбранному врагу",
    "если на цели есть любой дебафф, включая урон со временем: оглушение на 1.5 с",
  ],
  zone: null,
};

export default def;
