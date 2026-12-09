import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "counter_shot",
  name: "Ответный выстрел",
  aspectId: "hunt",
  status: "черновик",
  icon: "counter_shot.png",
  hook: "на себя: 6 с; первый удар по герою - ответ 28 физ по бьющему, затем эффект спадает",
  description:
    "Герой держит тетиву наготове. Первый, кто ударит его, получает ответную стрелу в упор.",
  cooldown: 11,
  manaCost: 28,
  castTime: null,
  damage: 28,
  application: "на себя",
  zoneLabel: "нет",
  effect: "бафф, урон",
  numbers: [
    "на себя 6 с: готовность к ответному выстрелу",
    "первый удар по герою за это время: 28 физического урона бьющему, готовность снимается",
    "если за 6 с удара не было - эффект просто истекает",
  ],
  zone: null,
};

export default def;
