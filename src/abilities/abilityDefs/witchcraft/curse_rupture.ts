import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "curse_rupture",
  name: "Срыв порчи",
  aspectId: "witchcraft",
  status: "одобрено",
  icon: "curse_rupture.png",
  hook: "цель: 26 порча; с Гнилой печатью 52 и снятие; иначе при any_debuff 36",
  description:
    "Проклятие срывается с цели рывком. Если на ней уже горит Гнилая печать, удар выдирает метку с полной силой.",
  cooldown: 6.5,
  manaCost: 32,
  castTime: null,
  damage: 26,
  application: "цель",
  zoneLabel: "нет",
  effect: "урон",
  numbers: [
    "26 урона порчей по выбранному врагу",
    "если на цели Гнилая печать: 52 урона порчей и снятие метки",
    "иначе, если на цели любой дебафф (any_debuff, включая DoT): 36 урона порчей",
  ],
  zone: null,
  combat: {
    aspect: "witchcraft",
    glyph: "✴",
    targetMode: "enemy",
    range: "ranged",
    reach: 4,
    effects: {
      rotSealMarkedDamage: 52,
      anyDebuffDamage: 36,
    },
  },
};

export default def;
