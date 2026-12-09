import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "hex_field",
  name: "Поле сглаза",
  aspectId: "witchcraft",
  status: "одобрено",
  icon: "hex_field.png",
  hook: "зона: углы вокруг пустого клика; через 1.5 с 22 порча + точность автоатак -30% на 3 с",
  description:
    "Вокруг пустой точки собирается поле ложного взгляда. Через короткую паузу оно вспыхивает и сбивает прицел врагов.",
  cooldown: 8,
  manaCost: 36,
  castTime: null,
  damage: 22,
  application: "зона",
  zoneLabel: "клик без эффекта, четыре угла вокруг, срыв с задержкой",
  effect: "урон, дебафф, зона-поле",
  numbers: [
    "задержка до срыва 1.5 с",
    "22 урона порчей на каждой из четырёх угловых клеток",
    "точность автоатак каждого поражённого врага снижена на 30% на 3 с",
  ],
  extra: "Повтор на том же якоре обновляет таймер срыва. Клетка клика эффекта не получает.",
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
      "A - через 1.5 с: 22 урона порчей, (dcol -1, drow -1), (dcol +1, drow -1), (dcol -1, drow +1), (dcol +1, drow +1)",
    ],
  },
  combat: {
    aspect: "witchcraft",
    glyph: "⬡",
    targetMode: "zone",
    range: "any",
    reach: 4,
    effects: {
      reactionDelay: 1.5,
      blindDuration: 3,
      blindPotency: 0.3,
    },
  },
};

export default def;
