import type { AbilityCatalogDef } from "../types";
import { attackSpeedReduceToSlowPotency } from "../../attackSpeed";

const def: AbilityCatalogDef = {
  id: "drive_call",
  name: "Загон",
  aspectId: "hunt",
  status: "одобрено",
  icon: "drive_call.png",
  hook: "все враги: каст 2.5 с, кд 14 с: 14 физ всем + скорость атаки всех врагов -25% на 3 с",
  description:
    "Герой подаёт сигнал загона. Стрелы и крик сбивают ритм всей стаи врагов на поле.",
  cooldown: 14,
  manaCost: 55,
  castTime: 2.5,
  damage: 14,
  application: "все враги",
  zoneLabel: "нет",
  effect: "урон, дебафф",
  numbers: [
    "время каста 2.5 с",
    "14 физического урона каждому врагу",
    "скорость атаки всех врагов снижена на 25% на 3 с",
  ],
  zone: null,
  combat: {
    aspect: "hunt",
    glyph: "📯",
    targetMode: "all_enemies",
    range: "any",
    reach: 0,
    damageChannel: "physical",
    attackRange: "ranged",
    effects: {
      castTime: 2.5,
      slowDuration: 3,
      slowPotency: attackSpeedReduceToSlowPotency(0.25),
    },
  },
};

export default def;
