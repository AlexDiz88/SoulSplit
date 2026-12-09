import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "blood_rite",
  name: "Ритуал крови",
  aspectId: "blood",
  status: "черновик",
  icon: "blood_rite.png",
  hook: "каст 2 с, кд 12 с: 10 крови всем; лечение 10 за каждого поражённого с кровотечением",
  description:
    "Герой проводит короткий ритуал над полем. Слабый всплеск крови касается всех, а уже кровоточащие враги кормят героя силой.",
  cooldown: 12,
  manaCost: 40,
  castTime: 2,
  damage: 10,
  application: "все враги",
  zoneLabel: "нет",
  effect: "урон, лечение",
  numbers: [
    "время каста 2 с",
    "10 урона крови каждому врагу на сетке",
    "за каждого поражённого врага с активным кровотечением: лечение героя 10",
  ],
  zone: null,
};

export default def;
