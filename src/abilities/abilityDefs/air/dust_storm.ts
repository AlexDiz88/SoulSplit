import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "dust_storm",
  name: "Пыльная буря",
  aspectId: "air",
  status: "черновик",
  icon: "dust_storm.png",
  hook: "каст 2.5 с, кд 14 с: 14 воздуха всем + скорость атаки всех врагов -30% на 3 с",
  description:
    "Герой поднимает пыль со всего поля. Враги получают короткий удар ветра и на время бьют заметно реже.",
  cooldown: 14,
  manaCost: 52,
  castTime: 2.5,
  damage: 14,
  application: "все враги",
  zoneLabel: "нет",
  effect: "урон, дебафф",
  numbers: [
    "время каста 2.5 с",
    "14 урона воздуха каждому врагу",
    "скорость атаки всех врагов снижена на 30% на 3 с",
  ],
};

export default def;
