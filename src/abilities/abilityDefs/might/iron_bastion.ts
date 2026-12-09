import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "iron_bastion",
  name: "Глухой бастион",
  aspectId: "might",
  status: "черновик",
  icon: "iron_bastion.png",
  hook: "на себя: 6 с входящий урон -25%, шанс блока повышен на 25%",
  description:
    "Герой встаёт глухим бастионом. Удары по нему слабее, а блок срабатывает чаще.",
  cooldown: 10,
  manaCost: 34,
  castTime: null,
  damage: 0,
  application: "на себя",
  zoneLabel: "нет",
  effect: "бафф, защита",
  numbers: [
    "входящий урон снижен на 25% на 6 с",
    "шанс блока повышен на 25% на 6 с",
    "без урона по врагам",
  ],
  zone: null,
};

export default def;
