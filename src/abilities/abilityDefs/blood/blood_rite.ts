import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "blood_rite",
  name: "Ритуал крови",
  aspectId: "blood",
  status: "одобрено",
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
  combat: {
    aspect: "blood",
    glyph: "卍",
    targetMode: "all_enemies",
    range: "any",
    reach: 0,
    effects: {
      castTime: 2,
      bloodRiteBleedHeal: 10,
    },
  },
};

export default def;
