import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "bone_retort",
  name: "Костяной отпор",
  aspectId: "necromancy",
  status: "одобрено",
  icon: "bone_retort.png",
  hook:
    "на себя 5 с: щит 55; каждый удар по герою - атакующий получает 14 смерти",
  description:
    "Обвивает грудь ребрами чужих трупов. Панцирь держит удар, а каждый, кто бьёт вас в упор, чувствует, как кости кусают в ответ.",
  cooldown: 10,
  manaCost: 34,
  castTime: null,
  damage: 0,
  application: "на себя",
  zoneLabel: "нет",
  effect: "щит, защита",
  numbers: [
    "щит 55 на 5 с",
    "пока действует щит или бафф отпора: каждый удар врага по герою наносит атакующему 14 урона смерти",
  ],
  extra:
    "Ответный урон срабатывает от автоатак и способностей, бьющих героя. Прислужников не поглощает.",
  combat: {
    aspect: "necromancy",
    glyph: "⛨",
    targetMode: "self",
    range: "any",
    reach: 0,
    effects: {
      shieldAmount: 55,
      shieldDuration: 5,
      boneRetortDuration: 5,
      boneRetortThorns: 14,
    },
  },
};

export default def;
