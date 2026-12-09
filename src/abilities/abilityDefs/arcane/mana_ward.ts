import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "mana_ward",
  name: "Манащит",
  aspectId: "arcane",
  status: "черновик",
  icon: "mana_ward.png",
  hook: "щит 58 на 6 с + восстановление маны 4/с на 6 с, без урона по врагам",
  description:
    "Герой сплетает вокруг себя оболочку из сырой маны. Пока щит держится, удары гасятся в магическом слое, а запас маны медленно возвращается.",
  cooldown: 9,
  manaCost: 32,
  castTime: null,
  damage: 0,
  application: "на себя",
  zoneLabel: "нет",
  effect: "щит, бафф",
  numbers: [
    "щит поглощает до 58 урона, держится 6 с",
    "восстановление маны 4 в секунду на 6 с",
  ],
};

export default def;
