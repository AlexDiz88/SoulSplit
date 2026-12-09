import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "deafening_peal",
  name: "Глухой раскат",
  aspectId: "lightning",
  status: "одобрено",
  icon: "deafening_peal.png",
  hook: "каст 2.5 с, кд 14 с: 10 молнии всем + прерывание каста + оглушение 1.2 с",
  description:
    "По полю проходит глухой раскат. Удар слабый, но срывает касты и на миг оглушает всех врагов.",
  cooldown: 14,
  manaCost: 48,
  castTime: 2.5,
  damage: 10,
  application: "все враги",
  zoneLabel: "нет",
  effect: "урон, контроль",
  numbers: [
    "время каста 2.5 с",
    "10 урона молнии каждому врагу на сетке",
    "прерывает каст каждого поражённого",
    "оглушение 1.2 с каждому поражённому",
  ],
  extra:
    "Не накладывает шок. Отличается от Грозового фронта: контроль и прерывание вместо стаков шока.",
  zone: null,
  combat: {
    aspect: "lightning",
    glyph: "♫",
    targetMode: "all_enemies",
    range: "any",
    reach: 0,
    effects: {
      castTime: 2.5,
      stunDuration: 1.2,
      interruptsCast: true,
    },
  },
};

export default def;
