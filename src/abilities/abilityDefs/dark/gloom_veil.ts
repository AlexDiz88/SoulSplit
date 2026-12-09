import type { AbilityCatalogDef } from "../types";
import { attackSpeedReduceToSlowPotency } from "../../attackSpeed";

const def: AbilityCatalogDef = {
  id: "gloom_veil",
  name: "Пелена мрака",
  aspectId: "dark",
  status: "одобрено",
  icon: "gloom_veil.png",
  hook: "зона: клик пустой, кольцо 4 клеток; без урона, скорость атаки -35% на 4 с",
  description:
    "Вокруг точки ложится пелена мрака. Враги в кольце бьют реже, будто руки вязнут в тени.",
  cooldown: 8,
  manaCost: 30,
  castTime: null,
  damage: 0,
  application: "зона",
  zoneLabel: "клик пустой, ортогональное кольцо из 4 клеток",
  effect: "дебафф, зона-поле",
  numbers: [
    "без прямого урона",
    "скорость атаки врагов на клетках кольца снижена на 35% на 4 с",
  ],
  extra: "Клетка клика эффекта не получает.",
  zone: {
    anchor: "клик",
    damage: "одинаковый",
    rows: [
      [".", ".", ".", "."],
      [".", ".", "A", "."],
      [".", "A", "+", "A"],
      [".", ".", "A", "."],
    ],
    notes: [
      "`+` - точка клика, без эффекта, (dcol 0, drow 0)",
      "A - эффект, (dcol 0, drow -1), (dcol -1, drow 0), (dcol +1, drow 0), (dcol 0, drow +1)",
    ],
  },
  combat: {
    aspect: "dark",
    glyph: "◎",
    targetMode: "zone",
    range: "any",
    reach: 4,
    effects: {
      slowDuration: 4,
      slowPotency: attackSpeedReduceToSlowPotency(0.35),
    },
  },
};

export default def;
