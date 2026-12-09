import type { AbilityCatalogDef } from "../types";
import { attackSpeedReduceToSlowPotency } from "../../attackSpeed";

const def: AbilityCatalogDef = {
  id: "charged_fissure",
  name: "Заряженный разлом",
  aspectId: "earth",
  status: "одобрено",
  icon: "charged_fissure.png",
  hook: "клик пустой, ореол из 6 клеток: через 1.5 с 7/с земли 4 с на каждой",
  description:
    "Отмечает точку без мгновенного удара. По периметру заряжается разлом, и через короткую паузу грунт давит на стоящих врагов, нанося урон земли каждую секунду.",
  cooldown: 8,
  manaCost: 36,
  damage: 28,
  application: "зона",
  zoneLabel: "клик без эффекта, шахматный ореол, урон с задержкой",
  effect: "урон, зона-поле",
  numbers: [
    "задержка до срыва 1.5 с",
    "7 урона земли в секунду на 4 с на каждой поражённой клетке",
    "скорость атаки поражённых врагов снижена на 20% на 4 с",
  ],
  extra:
    "Урон по клетке тикает, пока враг стоит на ней. Повторное применение на ту же клетку обновляет поле.",
  zone: {
    anchor: "клик",
    damage: "одинаковый",
    rows: [
      [".", "A", ".", "A"],
      ["A", ".", ".", "A"],
      [".", ".", "+", "."],
      ["A", ".", ".", "A"],
    ],
    notes: [
      "`+` - точка клика, без мгновенного эффекта",
      "все A - поле после задержки 1.5 с: 7/с земли 4 с + замедление, см. numbers",
      "A: (dcol -1, drow -2), (+1, -2), (-2, -1), (+2, -1), (-2, +1), (+2, +1)",
    ],
  },
  combat: {
    aspect: "earth",
    glyph: "⬡",
    targetMode: "zone",
    range: "any",
    reach: 4,
    effects: {
      fissureDelay: 1.5,
      fissureDps: 7,
      fissureDuration: 4,
      slowDuration: 4,
      slowPotency: attackSpeedReduceToSlowPotency(0.2),
    },
  },
};

export default def;
