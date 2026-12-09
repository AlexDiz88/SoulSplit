import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "mind_ward",
  name: "Щит рассудка",
  aspectId: "mind",
  status: "одобрено",
  icon: "mind_ward.png",
  hook: "на себя: щит 55 на 6 с; первый контроль по герою короче на 50%",
  description:
    "Вокруг рассудка смыкается щит. Он принимает удары и ослабляет первый жёсткий контроль, который пробьётся к герою.",
  cooldown: 10,
  manaCost: 34,
  castTime: null,
  damage: 0,
  application: "на себя",
  zoneLabel: "нет",
  effect: "щит, бафф, защита",
  numbers: [
    "щит поглощает 55 урона, до 6 с",
    "первый контроль по герою, пока щит активен: длительность снижена на 50%",
    "без урона по врагам",
  ],
  zone: null,
  combat: {
    aspect: "mind",
    glyph: "⛨",
    targetMode: "ally",
    range: "any",
    reach: 0,
    effects: {
      shieldAmount: 55,
      shieldDuration: 6,
      mindWardDuration: 6,
    },
  },
};

export default def;
