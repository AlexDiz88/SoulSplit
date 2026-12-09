import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "space_collapse",
  name: "Коллапс пространства",
  aspectId: "arcane",
  status: "одобрено",
  icon: "space_collapse.png",
  hook: "каст 2.5 с, кд 14 с: 14 аркана всем + сдвиг на 1 клетку ближе к герою",
  description:
    "Герой сжимает поле боя в сторону своей линии. Все враги получают короткий удар арканом и, если клетка свободна, сдвигаются на шаг ближе к герою.",
  cooldown: 14,
  manaCost: 55,
  castTime: 2.5,
  damage: 14,
  application: "все враги",
  zoneLabel: "нет",
  effect: "урон, контроль",
  numbers: [
    "время каста 2.5 с",
    "14 урона аркана каждому врагу",
    "каждый враг сдвигается на 1 клетку ближе к герою, если клетка свободна",
  ],
  combat: {
    aspect: "arcane",
    glyph: "⊚",
    targetMode: "all_enemies",
    range: "any",
    reach: 0,
    effects: { castTime: 2.5 },
  },
};

export default def;
