import type { AbilityCatalogDef } from "../types";
import { attackSpeedReduceToSlowPotency } from "../../attackSpeed";

const def: AbilityCatalogDef = {
  id: "frost_wreath",
  name: "Морозный венец",
  aspectId: "ice",
  status: "одобрено",
  icon: "frost_wreath.png",
  hook: "зона: клик пустой, кольцо 6 клеток; через 1.5 с 22 льда + скорость атаки -25% на 3 с; по клейму +10",
  description:
    "Вокруг пустой точки собирается морозный венец. Через короткую паузу он срывается и сковывает темп врагов; носитель Клейма стужи страдает сильнее.",
  cooldown: 8,
  manaCost: 36,
  castTime: null,
  damage: 22,
  application: "зона",
  zoneLabel: "клик без эффекта, кольцо из 6 клеток, срыв с задержкой",
  effect: "урон, дебафф, зона-поле",
  numbers: [
    "задержка до срыва 1.5 с",
    "22 урона льда на каждой клетке кольца",
    "скорость атаки каждого поражённого врага снижена на 25% на 3 с",
    "если на цели Клеймо стужи: дополнительно 10 урона льда (метка не снимается)",
  ],
  extra: "Повтор на том же якоре обновляет таймер срыва.",
  zone: {
    anchor: "клик",
    damage: "одинаковый",
    rows: [
      [".", "A", "A", "."],
      ["A", ".", ".", "A"],
      [".", ".", "+", "."],
      [".", "A", "A", "."],
    ],
    notes: [
      "`+` - точка клика, без мгновенного эффекта, (dcol 0, drow 0)",
      "A - через 1.5 с: 22 урона льда (+10 при Клейме стужи)",
      "A: (dcol -1, drow -2), (0, -2), (-2, -1), (+1, -1), (-1, +1), (0, +1)",
    ],
  },
  combat: {
    aspect: "ice",
    glyph: "❄",
    targetMode: "zone",
    range: "any",
    reach: 4,
    effects: {
      reactionDelay: 1.5,
      frostWreathBrandBonus: 10,
      slowDuration: 3,
      slowPotency: attackSpeedReduceToSlowPotency(0.25),
    },
  },
};

export default def;
