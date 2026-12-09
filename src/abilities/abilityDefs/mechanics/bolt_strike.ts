import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "bolt_strike",
  name: "Болтовой удар",
  aspectId: "mechanics",
  status: "одобрено",
  icon: "bolt_strike.png",
  hook: "цель: 38 механика; если на клетке цели ваше устройство - дополнительно 16",
  description:
    "Тяжёлый болт бьёт в выбранного врага. Если на его клетке уже стоит ваше устройство, удар усиливается отсчётом механизма.",
  cooldown: 5,
  manaCost: 26,
  castTime: null,
  damage: 38,
  application: "цель",
  zoneLabel: "нет",
  effect: "урон",
  numbers: [
    "38 урона механикой по выбранному врагу",
    "если на клетке цели стоит ваше устройство Механики: дополнительно 16 урона механикой",
  ],
  zone: null,
  combat: {
    aspect: "mechanics",
    glyph: "⚙",
    targetMode: "cell",
    range: "ranged",
    reach: 4,
    effects: { boltDeviceBonus: 16 },
  },
};

export default def;
