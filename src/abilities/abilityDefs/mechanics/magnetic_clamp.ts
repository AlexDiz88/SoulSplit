import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "magnetic_clamp",
  name: "Магнитная клешня",
  aspectId: "mechanics",
  status: "одобрено",
  icon: "magnetic_clamp.png",
  hook: "цель: 24 механика + цель не может сменить клетку на 2.5 с",
  description:
    "Магнитная клешня хватает выбранного врага. Удар короткий, но механизм держит цель на месте.",
  cooldown: 7,
  manaCost: 28,
  castTime: null,
  damage: 24,
  application: "цель",
  zoneLabel: "нет",
  effect: "урон, контроль",
  numbers: [
    "24 урона механикой по выбранному врагу",
    "цель не может сменить клетку на 2.5 с (атаки и касты доступны)",
  ],
  zone: null,
  combat: {
    aspect: "mechanics",
    glyph: "⊂",
    targetMode: "cell",
    range: "ranged",
    reach: 4,
    effects: { rootDuration: 2.5 },
  },
};

export default def;
