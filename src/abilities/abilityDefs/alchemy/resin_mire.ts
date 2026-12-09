import type { AbilityCatalogDef } from "../types";
import { attackSpeedReduceToSlowPotency } from "../../attackSpeed";

const def: AbilityCatalogDef = {
  id: "resin_mire",
  name: "Смоляная заводь",
  aspectId: "alchemy",
  status: "одобрено",
  icon: "resin_mire.png",
  hook: "зона: смола на клике 5 с - скорость атаки на клетке -35%, без DoT-кислоты",
  description:
    "На клетку выливается густая смола. Враги в ней вязнут: удары идут заметно реже, пока стоят в заводи.",
  cooldown: 7,
  manaCost: 28,
  castTime: null,
  damage: 0,
  application: "зона",
  zoneLabel: "1 клетка на клике",
  effect: "дебафф, зона-поле",
  numbers: [
    "заводь держится 5 с",
    "пока враг стоит на клетке: скорость атаки снижена на 35%",
  ],
  zone: {
    anchor: "клик",
    damage: "нет (только дебафф)",
    rows: [
      [".", ".", ".", "."],
      [".", ".", "X", "."],
      [".", ".", ".", "."],
      [".", ".", ".", "."],
    ],
    notes: [
      "`X` - точка клика, смоляная заводь, (dcol 0, drow 0)",
    ],
  },
  combat: {
    aspect: "alchemy",
    glyph: "🟤",
    targetMode: "zone",
    range: "any",
    reach: 4,
    effects: {
      mireDuration: 5,
      slowDuration: 0.35,
      slowPotency: attackSpeedReduceToSlowPotency(0.35),
    },
  },
};

export default def;
