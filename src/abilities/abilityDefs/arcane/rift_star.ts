import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "rift_star",
  name: "Звезда разлома",
  aspectId: "arcane",
  status: "одобрено",
  icon: "rift_star.png",
  hook: "зона: клик пустой, 4 луча вокруг 26 аркана + прерывание каста на поражённых",
  description:
    "Вокруг отмеченной точки вспыхивает звезда разлома из четырёх лучей. Враги на лучах получают удар арканом, а их текущий каст срывается.",
  cooldown: 7.5,
  manaCost: 36,
  castTime: null,
  damage: 26,
  application: "зона",
  zoneLabel: "клик без эффекта, четыре диагональных луча вокруг",
  effect: "урон, контроль",
  numbers: [
    "по 26 урона аркана на каждой из четырёх клеток лучей",
    "прерывает каст каждого поражённого врага",
  ],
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
      "`+` - точка клика, без эффекта",
      "все A - 26 урона аркана + прерывание каста",
      "A: (dcol -1, drow -1), (+1, -1), (-1, +1), (+1, +1)",
    ],
  },
  combat: {
    aspect: "arcane",
    glyph: "✸",
    targetMode: "zone",
    range: "any",
    reach: 4,
    effects: { interruptsCast: true },
  },
};

export default def;
