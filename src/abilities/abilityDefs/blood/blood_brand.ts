import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "blood_brand",
  name: "Метка крови",
  aspectId: "blood",
  status: "одобрено",
  icon: "blood_brand.png",
  hook: "цель: без урона, метка 6 с: усиливает Кровавый срыв / Алую дугу",
  description:
    "На выбранном враге вспыхивает кровавая метка. Сама по себе она тиха, но следующие удары Крови по этой цели срываются сильнее.",
  cooldown: 5.5,
  manaCost: 18,
  castTime: null,
  damage: 0,
  application: "цель",
  zoneLabel: "нет",
  effect: "дебафф",
  numbers: [
    "без прямого урона",
    "метка Крови на 6 с",
    "усиливает Кровавый срыв и Алую дугу по этой цели",
  ],
  extra: "На цели одна Метка крови. Повтор обновляет срок.",
  zone: null,
  combat: {
    aspect: "blood",
    glyph: "☍",
    targetMode: "enemy",
    range: "ranged",
    reach: 4,
    effects: { bloodBrandDuration: 6 },
  },
};

export default def;
