import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "cell_warp",
  name: "Сдвиг клетки",
  aspectId: "arcane",
  status: "черновик",
  icon: "cell_warp.png",
  hook: "цель: 36 аркана + телепорт на 1 клетку ближе к герою (если свободна)",
  description:
    "Герой выдёргивает врага из его клетки и вшивает обратно на шаг ближе. Удар арканом сопровождает перенос, если путь свободен.",
  cooldown: 6.5,
  manaCost: 30,
  castTime: null,
  damage: 36,
  application: "цель",
  zoneLabel: "нет",
  effect: "урон, контроль",
  numbers: [
    "36 урона аркана по выбранному врагу",
    "цель перемещается на 1 клетку ближе к герою, если клетка свободна",
  ],
  extra: "Если клетка ближе занята или за краем поля, урон проходит, перемещения нет.",
};

export default def;
