import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "granite_shell",
  name: "Гранитная оболочка",
  aspectId: "earth",
  status: "одобрено",
  icon: "granite_shell.png",
  hook: "щит 60 на 6 с + входящий урон героя -25% на 6 с, без урона по врагам",
  description:
    "Кожа срастается с плитами гранита. Пока оболочка держится, удары по вам слабеют, а слой камня принимает на себя часть удара.",
  cooldown: 10,
  manaCost: 35,
  damage: 0,
  application: "на себя",
  zoneLabel: "нет",
  effect: "защита, щит",
  numbers: [
    "щит поглощает до 60 урона, держится 6 с",
    "входящий урон снижен на 25% на 6 с",
  ],
  zone: null,
  combat: {
    aspect: "earth",
    glyph: "🪨",
    targetMode: "ally",
    range: "any",
    reach: 0,
    effects: {
      shieldAmount: 60,
      shieldDuration: 6,
      damageTakenReduceDuration: 6,
      damageTakenReduceMult: 0.75,
    },
  },
};

export default def;
