import type { AbilityCatalogDef } from "../types";
import { attackSpeedReduceToSlowPotency } from "../../attackSpeed";

const def: AbilityCatalogDef = {
  id: "stone_spike",
  name: "Каменный шип",
  aspectId: "earth",
  status: "одобрено",
  icon: "stone_spike.png",
  hook: "42 урона земли по цели + скорость атаки цели -30% на 4 с",
  description:
    "Из-под ног врага вырывается острый шип. Удар тяжёлый, и цели после него трудно разогнать темп атаки.",
  cooldown: 5.5,
  manaCost: 28,
  damage: 42,
  application: "цель",
  zoneLabel: "нет",
  effect: "урон, дебафф",
  numbers: [
    "42 урона земли по выбранному врагу",
    "скорость атаки цели снижена на 30% на 4 с",
  ],
  zone: null,
  combat: {
    aspect: "earth",
    glyph: "⛏",
    targetMode: "enemy",
    range: "any",
    reach: 4,
    effects: {
      slowDuration: 4,
      slowPotency: attackSpeedReduceToSlowPotency(0.3),
    },
  },
};

export default def;
