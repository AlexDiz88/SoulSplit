import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "twin_bonds",
  name: "Узы двоих",
  aspectId: "witchcraft",
  status: "одобрено",
  icon: "twin_bonds.png",
  hook: "цель: 20 порча + связь с соседом 5 с: 40% входящего урона зеркалится на связанного",
  description:
    "Двух врагов стягивает невидимая нить порчи. Боль одного отзывается в теле другого.",
  cooldown: 9,
  manaCost: 36,
  castTime: 1.5,
  damage: 20,
  application: "цель",
  zoneLabel: "нет",
  effect: "урон, дебафф",
  numbers: [
    "время каста 1.5 с",
    "20 урона порчей по выбранному врагу",
    "связывает цель с одним другим врагом в соседней клетке (манхэттен 1) на 5 с",
    "пока связь активна: 40% входящего урона по одному из связанной пары дополнительно наносится второму",
    "если подходящего соседа нет - связь не возникает, урон по цели всё равно проходит",
  ],
  extra: "Новые Узы двоих снимают предыдущую связь героя. Зеркальный урон не зеркалится повторно.",
  zone: null,
  combat: {
    aspect: "witchcraft",
    glyph: "⚭",
    targetMode: "enemy",
    range: "ranged",
    reach: 4,
    effects: {
      castTime: 1.5,
      twinBondDuration: 5,
      twinBondMirrorFraction: 0.4,
    },
  },
};

export default def;
