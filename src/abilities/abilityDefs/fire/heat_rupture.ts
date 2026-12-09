import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "heat_rupture",
  name: "Срыв жара",
  aspectId: "fire",
  status: "одобрено",
  icon: "heat_rupture.png",
  hook: "цель: 24 огня; с Клеймом жара 48 + горение 10/с 3 с и снятие; иначе горение 6/с 3 с",
  description:
    "Герой рвёт накопленный жар внутри цели. Без клейма это короткий ожог; с клеймом - жёсткий срыв и сильное горение.",
  cooldown: 6.5,
  manaCost: 28,
  castTime: null,
  damage: 24,
  application: "цель",
  zoneLabel: "нет",
  effect: "урон, дебафф",
  numbers: [
    "24 урона огня по выбранному врагу",
    "горение 6 урона в секунду, 3 с",
    "если на цели Клеймо жара: 48 урона огня, горение 10 урона в секунду на 3 с, метка снимается",
  ],
  extra: "Горение занимает слот DoT школы Огня и обновляет его.",
  zone: null,
  combat: {
    aspect: "fire",
    glyph: "💥",
    targetMode: "enemy",
    range: "ranged",
    reach: 4,
    effects: {
      burnPerSec: 6,
      burnDuration: 3,
      heatBrandMarkedDamage: 48,
      heatBrandBurnPerSec: 10,
      heatBrandBurnDuration: 3,
    },
  },
};

export default def;
