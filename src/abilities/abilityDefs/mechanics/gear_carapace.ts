import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "gear_carapace",
  name: "Шестерённый панцирь",
  aspectId: "mechanics",
  status: "одобрено",
  icon: "gear_carapace.png",
  hook: "на себя: щит 55 на 5 с + входящий физический урон снижен на 25% на 5 с",
  description:
    "Пластины и шестерни смыкаются вокруг героя. Панцирь держит удар и смягчает именно физическую боль.",
  cooldown: 9,
  manaCost: 30,
  castTime: null,
  damage: 0,
  application: "на себя",
  zoneLabel: "нет",
  effect: "щит, защита",
  numbers: [
    "щит 55 на 5 с или пока запас не сбит",
    "входящий физический урон снижен на 25% на 5 с",
  ],
  zone: null,
  combat: {
    aspect: "mechanics",
    glyph: "⛓",
    targetMode: "ally",
    range: "any",
    reach: 0,
    effects: {
      shieldAmount: 55,
      shieldDuration: 5,
      physDamageReduceDuration: 5,
      physDamageReduceMult: 0.75,
    },
  },
};

export default def;
