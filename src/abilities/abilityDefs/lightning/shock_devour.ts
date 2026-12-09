import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "shock_devour",
  name: "Пожиратель шока",
  aspectId: "lightning",
  status: "одобрено",
  icon: "shock_devour.png",
  hook: "цель: 22 молнии; снимает все стаки шока и +18 урона за каждый снятый стак",
  description:
    "Разряд выедает шок с цели. Чем больше стаков накопилось, тем сильнее финальный удар, а шок с цели сходит.",
  cooldown: 6.5,
  manaCost: 30,
  castTime: null,
  damage: 22,
  application: "цель",
  zoneLabel: "нет",
  effect: "урон",
  numbers: [
    "22 урона молнии по выбранному врагу",
    "снимает все стаки шока с цели",
    "за каждый снятый стак: дополнительно 18 урона молнии",
    "если шока нет - только базовый удар 22",
  ],
  extra: "Не вешает новый шок. Максимум 3 стака = до +54 к базовому удару.",
  zone: null,
  combat: {
    aspect: "lightning",
    glyph: "✧",
    targetMode: "enemy",
    range: "ranged",
    reach: 4,
    effects: {
      shockDevourBonusPerStack: 18,
    },
  },
};

export default def;
