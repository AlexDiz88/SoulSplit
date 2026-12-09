import type { AbilityCatalogDef } from "../types";
import { attackSpeedReduceToSlowPotency } from "../../definitions";

const def: AbilityCatalogDef = {
  id: "mind_exchange",
  name: "Обмен сознаний",
  aspectId: "mind",
  status: "одобрено",
  icon: "mind_exchange.png",
  hook: "цель: без урона, обмен клетками с самым дальним другим врагом; оба: скорость атаки -25% на 3 с",
  description:
    "Герой на мгновение меняет местами сознания двух врагов. Выбранный и самый дальний от героя другой враг меняются клетками и на миг теряют темп.",
  cooldown: 10,
  manaCost: 36,
  castTime: null,
  damage: 0,
  application: "цель",
  zoneLabel: "нет",
  effect: "контроль, дебафф",
  numbers: [
    "без прямого урона",
    "выбранный враг меняется клетками с самым дальним от героя другим живым врагом",
    "оба участника обмена: скорость атаки снижена на 25% на 3 с",
  ],
  extra: "Если другого врага нет, способность не срабатывает.",
  zone: null,
  combat: {
    aspect: "mind",
    glyph: "⇄",
    targetMode: "enemy",
    range: "ranged",
    reach: 4,
    effects: {
      slowDuration: 3,
      slowPotency: attackSpeedReduceToSlowPotency(0.25),
    },
  },
};

export default def;
