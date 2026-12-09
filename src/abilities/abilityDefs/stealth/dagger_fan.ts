import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "dagger_fan",
  name: "Веер кинжалов",
  aspectId: "stealth",
  status: "одобрено",
  icon: "dagger_fan.png",
  hook: "зона: клик пустой, два кинжала слева и справа; по 30 физич.; по метке +8",
  description:
    "Герой метает веер кинжалов мимо пустого якоря. Края режут, середина остаётся пустой.",
  cooldown: 7,
  manaCost: 30,
  castTime: null,
  damage: 30,
  application: "зона",
  zoneLabel: "клик без эффекта, два очага слева и справа",
  effect: "урон",
  numbers: [
    "30 физического урона на каждом кинжале",
    "точка клика без урона",
    "если на цели Метка тени: дополнительно 8 физического урона (метка не снимается)",
  ],
  zone: {
    anchor: "клик",
    damage: "одинаковый",
    rows: [
      [".", ".", ".", "."],
      [".", "A", "+", "B"],
      [".", ".", ".", "."],
      [".", ".", ".", "."],
    ],
    notes: [
      "`+` - точка клика, без эффекта, (dcol 0, drow 0)",
      "A - 30 урона, (dcol -1, drow 0)",
      "B - 30 урона, (dcol +1, drow 0)",
    ],
  },
  combat: {
    aspect: "stealth",
    glyph: "⚔",
    targetMode: "zone",
    range: "any",
    reach: 4,
    damageChannel: "physical",
    attackRange: "ranged",
    effects: { daggerFanMarkBonus: 8 },
  },
};

export default def;
