import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "titan_stomp",
  name: "Топот титана",
  aspectId: "might",
  status: "одобрено",
  icon: "titan_stomp.png",
  hook: "зона: ряд из 3 через клик; 24 физич. в клике + оглушение 1.2 с, по 18 на соседях",
  description:
    "Герой топает так, что дрожит линия перед ним. В центре удара врагов оглушает, по краям бьёт слабее.",
  cooldown: 8,
  manaCost: 34,
  castTime: null,
  damage: 24,
  application: "зона",
  zoneLabel: "ряд из трёх клеток через клик, разный урон",
  effect: "урон, контроль",
  numbers: [
    "клик: 24 физического урона + оглушение 1.2 с",
    "клетки слева и справа от клика: по 18 физического урона",
  ],
  zone: {
    anchor: "клик",
    damage: "разный",
    rows: [
      [".", ".", ".", "."],
      [".", "A", "X", "B"],
      [".", ".", ".", "."],
      [".", ".", ".", "."],
    ],
    notes: [
      "X - клик, 24 урона + оглушение 1.2 с, (dcol 0, drow 0)",
      "A - 18 урона, (dcol -1, drow 0)",
      "B - 18 урона, (dcol +1, drow 0)",
    ],
  },
  combat: {
    aspect: "might",
    glyph: "☷",
    targetMode: "zone",
    range: "any",
    reach: 4,
    damageChannel: "physical",
    attackRange: "melee",
    effects: { stunDuration: 1.2, zoneSecondaryRatio: 0.75 },
  },
};

export default def;
