import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "crumble",
  name: "Осыпание",
  aspectId: "earth",
  status: "черновик",
  icon: "crumble.png",
  hook: "22 урона земли + рыхлость 6 с: способности Земли по цели +25% урона",
  description:
    "Грунт под выбранным врагом осыпается и становится рыхлым. Удар слабый, но земля после этого лучше принимает ваши следующие удары школы.",
  cooldown: 5,
  manaCost: 22,
  castTime: null,
  damage: 22,
  application: "цель",
  zoneLabel: "нет",
  effect: "урон, дебафф",
  numbers: [
    "22 урона земли по выбранному врагу",
    "рыхлость на 6 с: способности Земли по этой цели наносят на 25% больше урона",
  ],
  extra: "Рыхлость обновляется повторным Осыпанием или Линией разлома.",
};

export default def;
