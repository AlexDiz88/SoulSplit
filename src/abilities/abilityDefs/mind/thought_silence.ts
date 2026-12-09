import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "thought_silence",
  name: "Молчание мысли",
  aspectId: "mind",
  status: "одобрено",
  icon: "thought_silence.png",
  hook: "цель: без урона, молчание 3 с (блок способностей цели)",
  description:
    "Герой гасит мысль о заклинании. Цель на короткое время не может применять способности, автоатака остаётся.",
  cooldown: 8,
  manaCost: 28,
  castTime: null,
  damage: 0,
  application: "цель",
  zoneLabel: "нет",
  effect: "контроль, дебафф",
  numbers: [
    "без прямого урона",
    "молчание 3 с: цель не применяет способности",
    "автоатака и перемещение не блокируются",
  ],
  zone: null,
  combat: {
    aspect: "mind",
    glyph: "⊘",
    targetMode: "enemy",
    range: "ranged",
    reach: 4,
    effects: { silenceDuration: 3 },
  },
};

export default def;
