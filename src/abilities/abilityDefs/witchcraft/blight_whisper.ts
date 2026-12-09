import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "blight_whisper",
  name: "Шепот порчи",
  aspectId: "witchcraft",
  status: "одобрено",
  icon: "blight_whisper.png",
  hook: "каст 2.5 с, кд 14 с: 14 порча всем + урон атаки всех врагов -25% на 4 с",
  description:
    "По полю проходит тихий шепот. Порча касается каждого врага и на миг ослабляет их удары.",
  cooldown: 14,
  manaCost: 48,
  castTime: 2.5,
  damage: 14,
  application: "все враги",
  zoneLabel: "нет",
  effect: "урон, дебафф",
  numbers: [
    "время каста 2.5 с",
    "14 урона порчей каждому врагу на сетке",
    "урон атаки каждого поражённого врага снижен на 25% на 4 с",
  ],
  zone: null,
  combat: {
    aspect: "witchcraft",
    glyph: "〰",
    targetMode: "all_enemies",
    range: "any",
    reach: 0,
    effects: {
      castTime: 2.5,
      atkDebuffDuration: 4,
      atkDebuffMult: 0.75,
    },
  },
};

export default def;
