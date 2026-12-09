import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "true_shot",
  name: "Верный выстрел",
  aspectId: "hunt",
  status: "одобрено",
  icon: "true_shot.png",
  hook: "цель: 42 физ",
  description:
    "Герой выпускает выверенную стрелу в выбранного врага. Наконечник бьёт чисто, без лишнего следа.",
  cooldown: 4.5,
  manaCost: 22,
  castTime: null,
  damage: 42,
  application: "цель",
  zoneLabel: "нет",
  effect: "урон",
  numbers: ["42 физического урона по выбранному врагу"],
  zone: null,
  combat: {
    aspect: "hunt",
    glyph: "◎",
    targetMode: "cell",
    range: "ranged",
    reach: 4,
    damageChannel: "physical",
    attackRange: "ranged",
  },
};

export default def;
