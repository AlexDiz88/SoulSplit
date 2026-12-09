import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "shadow_mark",
  name: "Метка тени",
  aspectId: "stealth",
  status: "одобрено",
  icon: "shadow_mark.png",
  hook: "цель: без урона, метка 6 с: усиливает Удар в спину / Тихий клинок / Веер кинжалов по цели",
  description:
    "Герой помечает жертву тенью клинка. Сама метка тиха, но следующие удары Скрытности по этой цели рвутся сильнее.",
  cooldown: 5.5,
  manaCost: 16,
  castTime: null,
  damage: 0,
  application: "цель",
  zoneLabel: "нет",
  effect: "дебафф",
  numbers: [
    "без прямого урона",
    "метка Метка тени на 6 с",
    "усиливает Удар в спину, Тихий клинок и Веер кинжалов по этой цели",
  ],
  extra: "На цели одна Метка тени. Повтор обновляет срок.",
  zone: null,
  combat: {
    aspect: "stealth",
    glyph: "◉",
    targetMode: "enemy",
    range: "ranged",
    reach: 4,
    effects: { shadowMarkDuration: 6 },
  },
};

export default def;
