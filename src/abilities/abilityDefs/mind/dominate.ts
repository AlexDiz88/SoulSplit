import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "dominate",
  name: "Подчинение",
  aspectId: "mind",
  status: "одобрено",
  icon: "dominate.png",
  hook: "цель: без урона, очарование 4 с: цель бьёт ближайшего союзника; по Печати воли 5.5 с",
  description:
    "Воля героя перехватывает врага. На короткое время цель видит в союзниках врагов и бьёт их своей автоатакой.",
  cooldown: 12,
  manaCost: 42,
  castTime: 1.5,
  damage: 0,
  application: "цель",
  zoneLabel: "нет",
  effect: "контроль, дебафф",
  numbers: [
    "время каста 1.5 с",
    "без прямого урона",
    "очарование 4 с: цель атакует ближайшего союзника-врага (если есть)",
    "если на цели Печать воли: очарование 5.5 с (метка не снимается)",
  ],
  extra: "Если рядом нет союзников цели, очарование всё равно держит её от атак по герою.",
  zone: null,
  combat: {
    aspect: "mind",
    glyph: "◉",
    targetMode: "enemy",
    range: "ranged",
    reach: 4,
    effects: {
      castTime: 1.5,
      charmDuration: 4,
      willSealCharmDuration: 5.5,
    },
  },
};

export default def;
