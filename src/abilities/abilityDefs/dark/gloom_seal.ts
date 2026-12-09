import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "gloom_seal",
  name: "Печать мрака",
  aspectId: "dark",
  status: "одобрено",
  icon: "gloom_seal.png",
  hook: "цель: без урона, печать 6 с: усиливает Срыв мрака / Клин затмения / Трясину пустоты по цели",
  description:
    "Герой клеймит врага печатью мрака. Пока знак жив, следующие приёмы Тьмы по этой цели бьют сильнее.",
  cooldown: 6,
  manaCost: 18,
  castTime: null,
  damage: 0,
  application: "цель",
  zoneLabel: "нет",
  effect: "дебафф",
  numbers: [
    "без прямого урона",
    "печать мрака 6 с на выбранном враге",
    "Срыв мрака, Клин затмения и Трясина пустоты по цели с печатью получают усиление (см. их Числа)",
  ],
  extra: "Повторная печать на той же цели обновляет срок. На цели одна печать мрака.",
  zone: null,
  combat: {
    aspect: "dark",
    glyph: "☉",
    targetMode: "enemy",
    range: "ranged",
    reach: 4,
    effects: { gloomSealDuration: 6 },
  },
};

export default def;
