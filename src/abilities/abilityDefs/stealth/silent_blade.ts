import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "silent_blade",
  name: "Тихий клинок",
  aspectId: "stealth",
  status: "одобрено",
  icon: "silent_blade.png",
  hook: "цель: 24 физич. + молчание 2.5 с; по Метке тени +10",
  description:
    "Клинок касается горла так тихо, что мысль о заклинании обрывается. Цель на миг не может применять способности.",
  cooldown: 8,
  manaCost: 28,
  castTime: null,
  damage: 24,
  application: "цель",
  zoneLabel: "нет",
  effect: "урон, контроль",
  numbers: [
    "24 физического урона по выбранному врагу",
    "молчание 2.5 с: цель не применяет способности",
    "если на цели Метка тени: дополнительно 10 физического урона (метка не снимается)",
  ],
  zone: null,
  combat: {
    aspect: "stealth",
    glyph: "✂",
    targetMode: "enemy",
    range: "melee",
    reach: 1,
    damageChannel: "physical",
    attackRange: "melee",
    effects: {
      silenceDuration: 2.5,
      interruptsCast: true,
      silentBladeMarkBonus: 10,
    },
  },
};

export default def;
