import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "will_seal",
  name: "Печать воли",
  aspectId: "mind",
  status: "одобрено",
  icon: "will_seal.png",
  hook: "цель: без урона, печать 6 с: усиливает Удар воли / Подчинение / Хор ужаса по цели",
  description:
    "На враге вспыхивает печать воли. Сама по себе она тиха, но следующие удары Разума по этой цели рвутся сильнее.",
  cooldown: 5.5,
  manaCost: 18,
  castTime: null,
  damage: 0,
  application: "цель",
  zoneLabel: "нет",
  effect: "дебафф",
  numbers: [
    "без прямого урона",
    "метка Печать воли на 6 с",
    "усиливает Удар воли, Подчинение и Хор ужаса по этой цели",
  ],
  extra: "На цели одна Печать воли. Повтор обновляет срок.",
  zone: null,
  combat: {
    aspect: "mind",
    glyph: "☍",
    targetMode: "enemy",
    range: "ranged",
    reach: 4,
    effects: { willSealDuration: 6 },
  },
};

export default def;
