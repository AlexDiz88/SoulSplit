import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "mana_ward",
  name: "Манащит",
  aspectId: "arcane",
  status: "одобрено",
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
  combat: {
    aspect: "arcane",
    glyph: "✦",
    targetMode: "self",
    range: "any",
    reach: 0,
    effects: {
      shieldAmount: 58,
      shieldDuration: 6,
      manaRegenPerSec: 4,
      manaRegenDuration: 6,
    },
  },
};

export default def;
