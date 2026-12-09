import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "spatial_shift",
  name: "Пространственный сдвиг",
  aspectId: "arcane",
  status: "одобрено",
  icon: "spatial_shift.png",
  hook: "цель: 36 аркана + телепорт на 1 шаг ближе к герою (если место свободно)",
  description:
    "Герой выдёргивает врага из его позиции и вшивает обратно на шаг ближе. Удар арканом сопровождает перенос, если путь свободен.",
  cooldown: 6.5,
  manaCost: 30,
  castTime: null,
  damage: 36,
  application: "цель",
  zoneLabel: "нет",
  effect: "урон, контроль",
  numbers: [
    "36 урона аркана по выбранному врагу",
    "цель перемещается на 1 шаг ближе к герою, если место свободно",
  ],
  extra: "Если место ближе занято или за краем поля, урон проходит, перемещения нет.",
  combat: {
    aspect: "arcane",
    glyph: "⟷",
    targetMode: "enemy",
    range: "ranged",
    reach: 4,
  },
};

export default def;
