import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "mirage_seal",
  name: "Печать миража",
  aspectId: "illusion",
  status: "одобрено",
  icon: "mirage_seal.png",
  hook: "цель: без урона, печать 6 с: усиливает Срыв облика / Ореол лжи по цели",
  description:
    "На выбранном враге вспыхивает ложная печать. Сама по себе она безвредна, но следующие удары иллюзий по этой цели бьют сильнее.",
  cooldown: 5.5,
  manaCost: 20,
  castTime: null,
  damage: 0,
  application: "цель",
  zoneLabel: "нет",
  effect: "дебафф",
  numbers: [
    "без прямого урона",
    "метка Печать миража на 6 с",
    "усиливает Срыв облика и Ореол лжи по этой цели (см. их числа)",
  ],
  extra: "Повтор печати на той же цели обновляет длительность. На цели одна печать.",
  zone: null,
  combat: {
    aspect: "illusion",
    glyph: "☍",
    targetMode: "enemy",
    range: "ranged",
    reach: 4,
    effects: { mirageSealDuration: 6 },
  },
};

export default def;
