import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "crimson_shell",
  name: "Багровая оболочка",
  aspectId: "blood",
  status: "черновик",
  icon: "crimson_shell.png",
  hook: "на себя: жертва 10% текущего HP, щит 58 на 5 с",
  description:
    "Герой выдавливает кровь на кожу, и она застывает багровой оболочкой. Плата своей жизнью даёт короткий щит.",
  cooldown: 9,
  manaCost: 26,
  castTime: null,
  damage: 0,
  application: "на себя",
  zoneLabel: "нет",
  effect: "щит",
  numbers: [
    "при активации: теряете 10% текущего здоровья",
    "щит 58 на 5 с или пока запас не сбит",
  ],
  zone: null,
};

export default def;
