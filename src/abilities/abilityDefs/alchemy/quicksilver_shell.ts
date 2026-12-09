import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "quicksilver_shell",
  name: "Ртутный панцирь",
  aspectId: "alchemy",
  status: "черновик",
  icon: "quicksilver_shell.png",
  hook: "щит 58 на 6 с, без урона по врагам",
  description:
    "Герой обливает себя живой ртутью. Металл застывает тонким панцирем и принимает удары, пока запас поглощения не иссякнет.",
  cooldown: 9,
  manaCost: 32,
  castTime: null,
  damage: 0,
  application: "на себя",
  zoneLabel: "нет",
  effect: "щит",
  numbers: [
    "щит поглощает до 58 урона, держится 6 с",
  ],
};

export default def;
