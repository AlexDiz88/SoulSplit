import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "rot_seal",
  name: "Гнилая печать",
  aspectId: "witchcraft",
  status: "одобрено",
  icon: "rot_seal.png",
  hook: "цель: без урона, печать 6 с: усиливает Срыв порчи / Перенос порчи / Чумную полосу",
  description:
    "На выбранном враге вспыхивает гнилая печать. Сама по себе она тиха, но следующие проклятия по этой цели срываются сильнее.",
  cooldown: 5.5,
  manaCost: 20,
  castTime: null,
  damage: 0,
  application: "цель",
  zoneLabel: "нет",
  effect: "дебафф",
  numbers: [
    "без прямого урона",
    "метка Гнилая печать на 6 с",
    "усиливает Срыв порчи, Перенос порчи и Чумную полосу по этой цели",
  ],
  extra: "На цели одна Гнилая печать. Повтор обновляет срок.",
  zone: null,
  combat: {
    aspect: "witchcraft",
    glyph: "☯",
    targetMode: "enemy",
    range: "ranged",
    reach: 4,
    effects: { rotSealDuration: 6 },
  },
};

export default def;
