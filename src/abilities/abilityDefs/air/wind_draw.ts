import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "wind_draw",
  name: "Притяжение",
  aspectId: "air",
  status: "одобрено",
  icon: "wind_draw.png",
  hook: "цель: 36 воздуха + сдвиг на 1 шаг ближе к герою (если место свободно)",
  description:
    "Герой рвёт воздух вокруг врага и тянет его к себе. Удар ветра сопровождает сдвиг, если путь свободен.",
  cooldown: 6.5,
  manaCost: 28,
  castTime: null,
  damage: 36,
  application: "цель",
  zoneLabel: "нет",
  effect: "урон, контроль",
  numbers: [
    "36 урона воздуха по выбранному врагу",
    "цель перемещается на 1 шаг ближе к герою, если место свободно",
  ],
  extra: "Если место ближе занято или за краем поля, урон проходит, перемещения нет.",
  combat: {
    aspect: "air",
    glyph: "⤵",
    targetMode: "enemy",
    range: "ranged",
    reach: 4,
  },
};

export default def;
