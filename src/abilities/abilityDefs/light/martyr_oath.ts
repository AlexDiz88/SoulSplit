import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "martyr_oath",
  name: "Клятва мученика",
  aspectId: "light",
  status: "черновик",
  icon: "martyr_oath.png",
  hook: "на себя: 5 с лечение 12/с; входящий урон повышен на 15% (один пакет)",
  description:
    "Герой даёт клятву мученика: свет закрывает раны, но тело принимает удары тяжелее. Один сияющий обет на всё время.",
  cooldown: 11,
  manaCost: 36,
  castTime: null,
  damage: 0,
  application: "на себя",
  zoneLabel: "нет",
  effect: "лечение, бафф",
  numbers: [
    "лечение 12 в секунду, 5 с",
    "входящий урон повышен на 15% на 5 с",
    "без урона по врагам",
  ],
  extra: "Усиление и ослабление в одном пакете Клятвы мученика (одна иконка).",
  zone: null,
};

export default def;
