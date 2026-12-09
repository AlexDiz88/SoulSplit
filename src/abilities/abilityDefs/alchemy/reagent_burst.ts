import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "reagent_burst",
  name: "Взрыв реагента",
  aspectId: "alchemy",
  status: "одобрено",
  icon: "reagent_burst.png",
  hook: "цель: 24 кислоты; с Реагентом 48 и снятие метки; иначе при any_dot 40",
  description:
    "Герой щёлкает искрой у цели. Если на враге уже висит Реагент, смесь рвётся сильнее и сжигает метку. Без метки, но при любом уроне со временем, вспышка всё равно мощнее обычной.",
  cooldown: 7.5,
  manaCost: 32,
  castTime: null,
  damage: 24,
  application: "цель",
  zoneLabel: "нет",
  effect: "урон",
  numbers: [
    "24 урона кислотой по выбранному врагу",
    "если на цели метка Реагент: 48 урона кислотой вместо 24 и снятие метки",
    "иначе, если на цели любой DoT (any_dot): 40 урона кислотой вместо 24",
  ],
  extra:
    "Приоритет: сначала Реагент, затем any_dot. Метка снимается только при срабатывании ветки Реагента.",
  combat: {
    aspect: "alchemy",
    glyph: "💥",
    targetMode: "cell",
    range: "ranged",
    reach: 4,
    effects: { reagentMarkedDamage: 48, reagentDotDamage: 40 },
  },
};

export default def;
