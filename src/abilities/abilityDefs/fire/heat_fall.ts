import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "heat_fall",
  name: "Падение жара",
  aspectId: "fire",
  status: "одобрено",
  icon: "heat_fall.png",
  hook: "зона: одна клетка клика; каст 2 с, через 1 с после каста 62 огня; по клейму +12",
  description:
    "Герой вызывает раскалённый камень над выбранной клеткой. После короткого каста камень падает с задержкой и крушит всё на месте удара.",
  cooldown: 12,
  manaCost: 44,
  castTime: 2,
  damage: 62,
  application: "зона",
  zoneLabel: "одна клетка клика, удар с задержкой после каста",
  effect: "урон",
  numbers: [
    "время каста 2 с",
    "задержка падения 1 с после каста",
    "62 урона огня на клетке клика",
    "если на цели Клеймо жара: дополнительно 12 урона огня (метка не снимается)",
  ],
  zone: {
    anchor: "клик",
    damage: "одинаковый",
    rows: [
      [".", ".", ".", "."],
      [".", ".", "X", "."],
      [".", ".", ".", "."],
      [".", ".", ".", "."],
    ],
    notes: [
      "X - клик, через 1 с после каста: 62 урона огня (+12 при Клейме жара), (dcol 0, drow 0)",
    ],
  },
  combat: {
    aspect: "fire",
    glyph: "☄",
    targetMode: "zone",
    range: "any",
    reach: 4,
    effects: {
      castTime: 2,
      reactionDelay: 1,
      heatFallBrandBonus: 12,
    },
  },
};

export default def;
