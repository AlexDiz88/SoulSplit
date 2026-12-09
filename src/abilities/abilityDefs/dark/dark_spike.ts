import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "dark_spike",
  name: "Шип тьмы",
  aspectId: "dark",
  status: "одобрено",
  icon: "dark_spike.png",
  hook: "цель: 40 тьмы",
  description:
    "Из тени вырывается острый шип и вонзается в выбранного врага. Удар короткий и чистый.",
  cooldown: 4.5,
  manaCost: 22,
  castTime: null,
  damage: 40,
  application: "цель",
  zoneLabel: "нет",
  effect: "урон",
  numbers: ["40 урона тьмы по выбранному врагу"],
  zone: null,
  combat: {
    aspect: "dark",
    glyph: "✝",
    targetMode: "enemy",
    range: "ranged",
    reach: 4,
    damageChannel: "magical",
    attackRange: "ranged",
  },
};

export default def;
