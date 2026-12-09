import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "emp_pulse",
  name: "Импульс разряда",
  aspectId: "mechanics",
  status: "черновик",
  icon: "emp_pulse.png",
  hook: "каст 2.5 с, кд 14 с: 12 механика всем + прерывание каста + точность автоатак -25% на 3 с",
  description:
    "Герой запускает импульс разряда по всему полю. Слабый удар стали сбивает касты и на миг путает прицел врагов.",
  cooldown: 14,
  manaCost: 48,
  castTime: 2.5,
  damage: 12,
  application: "все враги",
  zoneLabel: "нет",
  effect: "урон, дебафф, контроль",
  numbers: [
    "время каста 2.5 с",
    "12 урона механикой каждому врагу на сетке",
    "прерывает каст каждого поражённого врага",
    "точность автоатак каждого поражённого врага снижена на 25% на 3 с",
  ],
  zone: null,
};

export default def;
