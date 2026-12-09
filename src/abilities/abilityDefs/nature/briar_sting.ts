import type { AbilityCatalogDef } from "../types";

const def: AbilityCatalogDef = {
  id: "briar_sting",
  name: "Укол терновника",
  aspectId: "nature",
  status: "одобрено",
  icon: "briar_sting.png",
  hook: "цель: 36 природы + яд 7/с на 4 с",
  description:
    "Герой метает шип терновника во врага. Укол бьёт сразу, а яд ещё несколько секунд точит цель.",
  cooldown: 5,
  manaCost: 24,
  castTime: null,
  damage: 36,
  application: "цель",
  zoneLabel: "нет",
  effect: "урон, дебафф",
  numbers: [
    "36 урона природы по выбранному врагу",
    "яд 7 урона в секунду, 4 с",
  ],
  extra: "Яд занимает слот DoT школы Природы и обновляет его.",
  zone: null,
  combat: {
    aspect: "nature",
    glyph: "🌵",
    targetMode: "enemy",
    range: "ranged",
    reach: 4,
    effects: { poisonPerSec: 7, poisonDuration: 4 },
  },
};

export default def;
