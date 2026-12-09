import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "sanguine_burst",
  name: "Кровавый срыв",
  aspectId: "blood",
  status: "одобрено",
  icon: "sanguine_burst.png",
  hook: "цель: 24 крови; с Меткой крови 50 + лечение 25 и снятие; иначе при кровотечении 36",
  description:
    "Сгусток крови рвётся в цели. Если на ней уже горит Метка крови, удар выдирает метку с полной силой и возвращает герою здоровье.",
  cooldown: 6.5,
  manaCost: 30,
  castTime: null,
  damage: 24,
  application: "цель",
  zoneLabel: "нет",
  effect: "урон, лечение",
  numbers: [
    "24 урона крови по выбранному врагу",
    "если на цели Метка крови: 50 урона крови, лечение героя 25 и снятие метки",
    "иначе, если на цели кровотечение: 36 урона крови",
  ],
  zone: null,
  combat: {
    aspect: "blood",
    glyph: "✧",
    targetMode: "enemy",
    range: "ranged",
    reach: 4,
    effects: {
      sanguineBrandDamage: 50,
      sanguineBleedDamage: 36,
      sanguineBrandHeal: 25,
    },
  },
};

export default def;
