import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "beast_hide",
  name: "Шкура зверя",
  aspectId: "beast",
  status: "черновик",
  icon: "beast_hide.png",
  hook: "5 с: входящий урон -35%, возврат 10% урона до снижения, кд 16 с",
  description:
    "Тело героя покрывает звериная шкура: удары слабеют, а часть силы врага рикошетом возвращается обратно.",
  cooldown: 16,
  manaCost: 24,
  damage: 0,
  application: "на себя",
  zoneLabel: "нет",
  effect: "защита",
  numbers: [
    "входящий урон снижен на 35% на 5 с",
    "возвращает атакующему 10% урона, который нанесли герою (считается до снижения от шкуры)",
  ],
  zone: null,
};

export default def;
