import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "grove_gift",
  name: "Дар рощи",
  aspectId: "nature",
  status: "одобрено",
  icon: "grove_gift.png",
  hook: "на себя: мгновенное лечение 48 + снимает один дебафф, без урона врагам",
  description:
    "Роща отвечает коротким даром жизни. Герой сразу восстанавливает силы и сбрасывает одну порчу с себя.",
  cooldown: 10,
  manaCost: 34,
  castTime: null,
  damage: 0,
  application: "на себя",
  zoneLabel: "нет",
  effect: "лечение",
  numbers: [
    "мгновенное лечение 48",
    "снимает один дебафф с героя",
    "без урона по врагам",
  ],
  zone: null,
  combat: {
    aspect: "nature",
    glyph: "💚",
    targetMode: "self",
    range: "any",
    reach: 0,
    effects: { healAmount: 48 },
  },
};

export default def;
