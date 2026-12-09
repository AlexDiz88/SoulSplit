import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "lie_halo",
  name: "Ореол лжи",
  aspectId: "illusion",
  status: "одобрено",
  icon: "lie_halo.png",
  hook: "зона: клик пустой, кольцо 6 клеток 22 эфир + точность автоатак -30% на 3 с; по печати +10",
  description:
    "Вокруг пустой точки вспыхивает кольцо лживых бликов. Враги бьют мимо силуэтов, которых нет, а носитель Печати миража страдает сильнее.",
  cooldown: 7.5,
  manaCost: 34,
  castTime: null,
  damage: 22,
  application: "зона",
  zoneLabel: "клик без эффекта, кольцо из 6 клеток",
  effect: "урон, дебафф",
  numbers: [
    "22 урона эфиром на каждой клетке кольца",
    "точность автоатак каждого поражённого врага снижена на 30% на 3 с",
    "если на цели Печать миража: дополнительно 10 урона эфиром (метка не снимается)",
  ],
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
      "`+` - точка клика, без эффекта, (dcol 0, drow 0)",
      "A - 22 урона эфиром (+10 при Печати миража)",
      "A: (dcol -1, drow -2), (0, -2), (-2, -1), (+1, -1), (-1, +1), (0, +1)",
    ],
  },
  combat: {
    aspect: "illusion",
    glyph: "◯",
    targetMode: "zone",
    range: "any",
    reach: 4,
    effects: {
      blindDuration: 3,
      blindPotency: 0.3,
      lieHaloSealBonus: 10,
    },
  },
};

export default def;
