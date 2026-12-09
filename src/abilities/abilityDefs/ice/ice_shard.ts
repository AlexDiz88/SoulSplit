import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "ice_shard",
  name: "Ледяной осколок",
  aspectId: "ice",
  status: "одобрено",
  icon: "ice_shard.png",
  hook: "цель: 26 льда; с Клеймом стужи 50 и снятие; иначе хрупкость: следующий удар +35%, 4 с",
  description:
    "Острый осколок льда вонзается в цель. Если на ней уже горит Клеймо стужи, удар выдирает метку с полной силой; иначе цель становится хрупкой.",
  cooldown: 6.5,
  manaCost: 30,
  castTime: null,
  damage: 26,
  application: "цель",
  zoneLabel: "нет",
  effect: "урон, дебафф",
  numbers: [
    "26 урона льда по выбранному врагу",
    "если на цели Клеймо стужи: 50 урона льда и снятие метки",
    "иначе: хрупкость на 4 с - следующий удар по цели наносит на 35% больше урона, затем хрупкость снимается",
  ],
  zone: null,
  combat: {
    aspect: "ice",
    glyph: "❄",
    targetMode: "enemy",
    range: "ranged",
    reach: 4,
    effects: {
      frostBrandMarkedDamage: 50,
      fragileDuration: 4,
      fragilePotency: 0.35,
    },
  },
};

export default def;
