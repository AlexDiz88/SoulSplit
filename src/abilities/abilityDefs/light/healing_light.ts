import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "healing_light",
  name: "Целительный свет",
  aspectId: "light",
  status: "одобрено",
  icon: "healing_light.png",
  hook: "на себя: мгновенное лечение 52, без урона врагам",
  description:
    "Герой собирает мягкий свет в ладонях и сразу закрывает раны. Удара по врагам нет.",
  cooldown: 9,
  manaCost: 32,
  castTime: null,
  damage: 0,
  application: "на себя",
  zoneLabel: "нет",
  effect: "лечение",
  numbers: [
    "мгновенное лечение 52",
    "без урона по врагам",
  ],
  zone: null,
  combat: {
    aspect: "light",
    glyph: "+",
    targetMode: "self",
    range: "any",
    reach: 0,
    effects: { healAmount: 52 },
  },
};

export default def;
