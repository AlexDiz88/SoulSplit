import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "rift_seal",
  name: "Печать разрыва",
  aspectId: "arcane",
  status: "одобрено",
  icon: "rift_seal.png",
  hook: "цель: без урона, печать 6 с: усиливает Косой разрыв / Заряженное кольцо по цели",
  description:
    "На враге вспыхивает тонкая печать разрыва пространства. Сама по себе она не ранит, но следующая способность Аркана по этой цели использует печать как точку силы.",
  cooldown: 5,
  manaCost: 18,
  castTime: null,
  damage: 0,
  application: "цель",
  zoneLabel: "нет",
  effect: "дебафф",
  numbers: [
    "без мгновенного урона",
    "Печать разрыва на 6 с на выбранном враге",
    "Косой разрыв: урон по этой цели повышен на 25%",
    "Заряженное кольцо: дополнительно 12 урона аркана по этой цели и снятие печати",
  ],
  extra: "На цели одна Печать разрыва. Повторное применение обновляет срок.",
  combat: {
    aspect: "arcane",
    glyph: "☍",
    targetMode: "enemy",
    range: "ranged",
    reach: 4,
    effects: { riftSealDuration: 6 },
  },
};

export default def;
