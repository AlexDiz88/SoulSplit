import type { AbilityCatalogDef } from "../types";
import { attackSpeedIncreaseToHasteMult } from "../../attackSpeed";

const def: AbilityCatalogDef = {
  id: "frenzy",
  name: "Бешенство",
  aspectId: "beast",
  status: "одобрено",
  icon: "frenzy.png",
  hook: "на себя 5 с: скорость атаки +35%, входящий урон +15% (tradeoff)",
  description:
    "Дух зверя разжигает кровь героя: удары сыплются чаще, но шкура на миг открывается вражеским клинкам.",
  cooldown: 11,
  manaCost: 30,
  castTime: null,
  damage: 0,
  application: "на себя",
  zoneLabel: "нет",
  effect: "бафф",
  numbers: [
    "скорость атаки повышена на 35% на 5 с",
    "входящий урон повышен на 15% на 5 с",
  ],
  combat: {
    aspect: "beast",
    glyph: "💢",
    targetMode: "self",
    range: "any",
    reach: 0,
    effects: {
      frenzyDuration: 5,
      hasteDuration: 5,
      hasteIntervalMult: attackSpeedIncreaseToHasteMult(0.35),
      frenzyDamageTakenAmp: 0.15,
    },
  },
};

export default def;
