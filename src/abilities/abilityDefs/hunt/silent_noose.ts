import type { AbilityCatalogDef } from "../types";
import { attackSpeedReduceToSlowPotency } from "../../attackSpeed";

const def: AbilityCatalogDef = {
  id: "silent_noose",
  name: "Тихая петля",
  aspectId: "hunt",
  status: "одобрено",
  icon: "silent_noose.png",
  hook: "зона: клик пустой, 4 угла вокруг; через 2 с 24 физ + скорость атаки -25% на 3 с; по метке +8",
  description:
    "Вокруг точки натягивается невидимая петля. Через миг она сжимается: врагов по углам рвут верёвки и дротики.",
  cooldown: 9,
  manaCost: 34,
  castTime: null,
  damage: 24,
  application: "зона",
  zoneLabel: "клик пустой, четыре угла вокруг клика; срыв через 2 с",
  effect: "урон, дебафф, зона-поле",
  numbers: [
    "через 2 с после применения: 24 физического урона на четырёх угловых клетках",
    "скорость атаки поражённых врагов снижена на 25% на 3 с",
    "если на поражённом враге Метка охотника: дополнительно 8 физического урона (метка не снимается)",
  ],
  extra: "Клетка клика эффекта не получает. Узор за краем поля игнорируется.",
  zone: {
    anchor: "клик",
    damage: "одинаковый",
    rows: [
      [".", ".", ".", "."],
      [".", "A", ".", "A"],
      [".", ".", "+", "."],
      [".", "A", ".", "A"],
    ],
    notes: [
      "`+` - точка клика, без эффекта, (dcol 0, drow 0)",
      "A - срыв через 2 с, (dcol -1, drow -1), (dcol +1, drow -1), (dcol -1, drow +1), (dcol +1, drow +1)",
    ],
  },
  combat: {
    aspect: "hunt",
    glyph: "⌖",
    targetMode: "zone",
    range: "any",
    reach: 4,
    damageChannel: "physical",
    attackRange: "ranged",
    effects: {
      reactionDelay: 2,
      slowDuration: 3,
      slowPotency: attackSpeedReduceToSlowPotency(0.25),
      hunterMarkBonus: 8,
    },
  },
};

export default def;
