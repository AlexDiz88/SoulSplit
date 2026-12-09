import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "bitter_chill",
  name: "Стужа",
  aspectId: "ice",
  status: "черновик",
  icon: "bitter_chill.png",
  hook: "каст 2 с, кд 12 с: 12 льда всем + скорость атаки всех врагов -30% на 3 с",
  description:
    "По полю проходит стужа. Удар слабее лавины, но на миг все враги бьют заметно реже.",
  cooldown: 12,
  manaCost: 42,
  castTime: 2,
  damage: 12,
  application: "все враги",
  zoneLabel: "нет",
  effect: "урон, дебафф",
  numbers: [
    "время каста 2 с",
    "12 урона льда каждому врагу на сетке",
    "скорость атаки каждого поражённого врага снижена на 30% на 3 с",
  ],
  zone: null,
};

export default def;
