import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "taint_brand",
  name: "Клеймо тлена",
  aspectId: "necromancy",
  status: "черновик",
  icon: "taint_brand.png",
  hook:
    "цель: без урона, клеймо 6 с: усиливает Жнеца душ / Столб праха по цели; при смерти цели лечение 25",
  description:
    "Вдавливает в плоть врага серую печать тлена. Сама по себе она не ранит, но следующая могильная магия по этой цели бьёт сильнее, а если отмеченный падает - часть жизни возвращается вам.",
  cooldown: 5,
  manaCost: 18,
  castTime: null,
  damage: 0,
  application: "цель",
  zoneLabel: "нет",
  effect: "дебафф",
  numbers: [
    "без прямого урона",
    "клеймо тлена на 6 с",
    "Жнец душ и Столб праха по цели с клеймом усилены (см. их Числа) и снимают клеймо",
    "если цель с клеймом умирает: лечение героя 25",
  ],
};

export default def;
